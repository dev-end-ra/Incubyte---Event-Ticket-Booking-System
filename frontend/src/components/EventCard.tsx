import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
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
      style={{ animationDelay: `${Math.min(index * 45, 260)}ms` }}
      className="group animate-fade-up flex flex-col justify-between rounded-2xl bg-white/85 backdrop-blur-md border border-stone-200/90 hover:border-stone-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(28,25,23,0.09)] overflow-hidden transition-all duration-300 shadow-[0_4px_18px_rgba(28,25,23,0.04)]"
    >
      <div>
        <div className="relative h-40 w-full overflow-hidden bg-stone-100 border-b border-stone-200/80">
          <img
            src={getCategoryBannerSrc(event.category)}
            alt={`${event.category} category illustration`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span
              className={`glass-pill inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium capitalize ${getCategoryBadgeClass(
                event.category
              )}`}
            >
              {event.category}
            </span>
            <span className="glass-pill px-2.5 py-0.5 rounded-lg text-xs font-mono text-stone-700">
              {event.eventCode}
            </span>
          </div>
        </div>

        <div className="p-5 pb-0">
          <h3 className="text-lg font-semibold text-stone-900 line-clamp-2 group-hover:text-stone-700 transition-colors">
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

      <div className="m-5 mt-6 pt-4 border-t border-stone-200/70 flex items-center justify-between gap-3">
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
          <span>{buttonLabel}</span>
          {!isDisabled && (
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          )}
        </button>
      </div>
    </article>
  );
}
