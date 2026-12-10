import { useState } from 'react';
import type { EventItem } from '../../types/api';
import { Modal } from '../ui/Modal';
import { inputClass, primaryBtnClass, secondaryBtnClass } from '../ui/styles';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onAddSeats: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onAddSeats }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('50');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onAddSeats(event.id, Number(seats));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title="Add Seats"
      subtitle={`${event.name} (${event.seatsAvailable} seats available)`}
      maxWidthClass="max-w-sm"
      onClose={onClose}
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            Seats to add
          </label>
          <input
            type="number"
            min={1}
            step={1}
            required
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={secondaryBtnClass}>
            Cancel
          </button>
          <button type="submit" disabled={submitting} className={primaryBtnClass}>
            {submitting ? 'Adding...' : 'Add Seats'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
