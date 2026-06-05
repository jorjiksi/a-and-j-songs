import time
from django.core.management.base import BaseCommand
from django.db import connection
from django.db.utils import OperationalError


class Command(BaseCommand):
    help = "Wait for database to become available"

    def handle(self, *args, **options):
        self.stdout.write("Waiting for database...")
        attempts = 0
        while True:
            try:
                connection.ensure_connection()
                self.stdout.write(self.style.SUCCESS("Database available."))
                return
            except OperationalError:
                attempts += 1
                if attempts % 5 == 0:
                    self.stdout.write(f"Still waiting... ({attempts}s)")
                time.sleep(1)
