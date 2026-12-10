import { Calendar, MapPin, Users } from 'lucide-react';
import type { EventItem } from '../types/api';
import {
  formatCurrency,
  formatDateTime,
  getCategoryBadgeClass,
  getCategoryBannerSrc,
} from '../utils/formatters';
import { primaryBtnClass } from './ui/styles';

interface EventCardProps {
  event: EventItem;
  index?: number;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, index = 0, onBookClick }: EventCardProps) {
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = hasStarted || isSoldOut;

  let buttonLabel = 'Book Tickets';
  if (hasStarted) {
    buttonLabel = 'Event Started';
  } else if (isSoldOut) {
    buttonLabel = 'Sold Out';
  }

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      className="group animate-fade-up flex flex-col justify-between rounded-xl bg-white border border-stone-200 hover:border-stone-300 hover:-translate-y-0.5 hover:shadow-md overflow-hidden transition-all duration-200 shadow-xs"
    >
      <div>
        <div className="h-36 w-full overflow-hidden bg-stone-100 border-b border-stone-200">
          <img
            src={getCategoryBannerSrc(event.category)}
            alt={`${event.category} category illustration`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="p-5 pb-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border capitalize ${getCategoryBadgeClass(
                event.category
              )}`}
            >
              {event.category}
            </span>
            <span className="text-xs font-mono text-stone-500">
              {event.eventCode}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-stone-900 line-clamp-2">
            {event.name}
          </h3>

          <div className="mt-4 space-y-2 text-sm text-stone-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-stone-400 shrink-0" />
              <span>{formatDateTime(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-stone-400 shrink-0" />
              <span
                className={
                  isSoldOut
                    ? 'text-red-700 font-medium'
                    : event.seatsAvailable <= 15
                      ? 'text-amber-700 font-medium'
                      : 'text-stone-600'
                }
              >
                {isSoldOut
                  ? 'Sold out'
                  : `${event.seatsAvailable} seats available`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="m-5 mt-6 pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-stone-500">Price</div>
          <div className="text-lg font-bold text-stone-900 tabular-nums">
            {formatCurrency(event.ticketPrice)}
          </div>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
          className={primaryBtnClass}
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
