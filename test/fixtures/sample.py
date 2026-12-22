"""Python fixture: decorators, dataclasses, type hints, f-strings, async."""
from __future__ import annotations

import asyncio
import re
from dataclasses import dataclass, field
from typing import ClassVar, Iterable

ORIGIN_RE = re.compile(r"^(?P<country>[A-Z]{2})-(\d+)$")
MAX_TEMP: float = 140.5


def logged(func):
    """Log every call to *func*."""
    def wrapper(*args, **kwargs):
        print(f"calling {func.__name__} with {args!r} and {kwargs}")
        return func(*args, **kwargs)
    return wrapper


@dataclass(frozen=True)
class Batch:
    origin: str
    weight_kg: float = 1.0
    notes: list[str] = field(default_factory=list)
    count: ClassVar[int] = 0

    @property
    def is_large(self) -> bool:
        return self.weight_kg > 10 and not self.notes

    @logged
    def label(self, prefix: str = "batch") -> str:
        return f"{prefix}:{self.origin}:{self.weight_kg:.2f}\n"


async def roast_all(batches: Iterable[Batch], *, delay: float = 0.1) -> dict[str, bool]:
    results = {}
    for index, batch in enumerate(batches):
        await asyncio.sleep(delay)
        results[batch.origin] = batch.is_large or index % 2 == 0
    return results


if __name__ == "__main__":
    data = [Batch("EC-12", 12.5), Batch("GH-7"), Batch("MG-3", notes=["fruity"])]
    match = ORIGIN_RE.match("EC-12")
    print(asyncio.run(roast_all(data)), match and match.group("country"), None, True)
    undefined_name.call()  # intentional error
