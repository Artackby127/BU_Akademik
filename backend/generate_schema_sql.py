"""
Generates a DBA-compliant PostgreSQL 17 DDL script
for all Django models in the project (including django_migrations),
prefixed with the target schema name.

Usage:
    python generate_schema_sql.py [schema_name] [--output path/to/schema.sql]
Default schema_name: belek_academic
"""

import argparse
import os
import re
from pathlib import Path

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
os.environ["USE_SQLITE"] = "1"

import django  # noqa: E402

django.setup()

from django.apps import apps  # noqa: E402
from django.db.backends.postgresql.base import DatabaseWrapper  # noqa: E402
from django.db.migrations.recorder import MigrationRecorder  # noqa: E402


def build_offline_pg_wrapper():
    settings_dict = {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "belekuni",
        "USER": "belek02",
        "PASSWORD": "",
        "HOST": "127.0.0.1",
        "PORT": "5432",
        "ATOMIC_REQUESTS": False,
        "AUTOCOMMIT": True,
        "CONN_MAX_AGE": 0,
        "CONN_HEALTH_CHECKS": False,
        "OPTIONS": {},
        "TIME_ZONE": "Europe/Istanbul",
    }
    wrapper = DatabaseWrapper(settings_dict)
    wrapper.pg_version = 170000
    wrapper.features.uses_server_side_binding = False
    return wrapper


def qualify_table_names(sql: str, schema: str, table_names: list[str]) -> str:
    for tbl in sorted(table_names, key=len, reverse=True):
        pattern = rf'(?<!\.)"{re.escape(tbl)}"'
        sql = re.sub(pattern, f'"{schema}"."{tbl}"', sql)
    return sql


def main():
    parser = argparse.ArgumentParser(description="Generate DBA-compliant PostgreSQL 17 schema SQL.")
    parser.add_argument("schema", nargs="?", default="belek_academic", help="Target schema name (e.g. belek_academic)")
    parser.add_argument("--output", "-o", default="", help="Output SQL file path")
    args = parser.parse_args()

    schema = args.schema.strip()
    if not schema.startswith("belek_") or len(schema) > 25:
        raise SystemExit("Hata: Sema adi 'belek_' ile baslamali ve en fazla 25 karakter olmalidir.")

    # Topological order: contenttypes -> auth -> accounts -> groups -> activities -> admin -> sessions
    app_order = ["contenttypes", "auth", "accounts", "groups", "activities", "admin", "sessions"]
    models_list = []
    for app_label in app_order:
        app_config = apps.get_app_config(app_label)
        for model in app_config.get_models():
            if model._meta.managed and not model._meta.proxy:
                models_list.append(model)

    # Include Django's django_migrations table as requested by DBA
    models_list.append(MigrationRecorder.Migration)

    all_tables = {m._meta.db_table for m in models_list}
    for m in models_list:
        for f in m._meta.local_many_to_many:
            if f.remote_field.through and f.remote_field.through._meta.auto_created:
                all_tables.add(f.remote_field.through._meta.db_table)

    wrapper = build_offline_pg_wrapper()
    with wrapper.schema_editor(collect_sql=True) as editor:
        for model in models_list:
            editor.create_model(model)
        for sql in editor.deferred_sql:
            editor.execute(sql, None)
        statements = list(editor.collected_sql)

    qualified_statements = [
        qualify_table_names(stmt.strip().rstrip(";"), schema, list(all_tables)) + ";"
        for stmt in statements
        if stmt.strip()
    ]

    output_lines = [
        "-- BU Akademik Veri Toplama Sistemi (Ekip 02) - PostgreSQL 17 Sema Betigi",
        f"-- Hedef Sema: {schema}",
        "",
        f'CREATE SCHEMA IF NOT EXISTS "{schema}";',
        "",
        *qualified_statements,
        "",
    ]

    out_path = (
        Path(args.output)
        if args.output
        else Path(__file__).resolve().parent.parent / "docs" / "schema.sql"
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(output_lines), encoding="utf-8")
    print(f"Schema SQL generated successfully: {out_path} ({len(qualified_statements)} statements)")


if __name__ == "__main__":
    main()
