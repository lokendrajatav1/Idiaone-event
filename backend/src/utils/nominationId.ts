import { Counter } from '../models/Counter';

const NOMINATION_COUNTER_KEY = 'ocai_nomination_2026';

export function formatNominationId(sequence: number, year = 2026): string {
  return `OCAI-${year}-${String(sequence).padStart(4, '0')}`;
}

export async function generateNextNominationId(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { key: NOMINATION_COUNTER_KEY },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return formatNominationId(counter.seq);
}
