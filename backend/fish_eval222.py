"""Offline comparison of manually labelled species and recorded predictions.
JSONL rows: sample_id, expected (scientific name), scientific_name, unknown.
No photos, network access, model calls or credentials required.
"""
import collections
import json
import sys


def score(rows):
    seen = set()
    totals = collections.Counter()
    by_species = collections.defaultdict(collections.Counter)
    for row in rows:
        key = str(row.get('sample_id') or '').strip()
        label = ' '.join((row.get('expected') or '').casefold().split())
        guess = ' '.join((row.get('scientific_name') or '').casefold().split())
        if not key or key in seen or not label or not isinstance(row.get('unknown'), bool):
            raise ValueError('Missing label, missing decision or duplicate sample')
        if not row['unknown'] and not guess:
            raise ValueError('Missing prediction')
        seen.add(key)
        outcome = 'abstain' if row['unknown'] else 'correct' if label == guess else 'wrong'
        totals[outcome] += 1
        by_species[label][outcome] += 1
    if not seen:
        raise ValueError('No labelled samples')
    return dict(n=len(seen), outcomes=totals, by_species=by_species,
                accuracy=totals['correct'] / len(seen),
                coverage=1 - totals['abstain'] / len(seen))


if __name__ == '__main__':
    print(json.dumps(score(json.loads(line) for line in sys.stdin if line.strip()), indent=2))
