import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { format, isSameDay } from 'date-fns';
import { Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react';
import 'react-calendar/dist/Calendar.css';
import { useTranslation } from 'react-i18next';

const TempleCalendar = ({ events }) => {
    const { t } = useTranslation();
    const [date, setDate] = useState(new Date());

    const selectedDateEvents = events.filter(event =>
        isSameDay(new Date(event.date), date)
    );

    const tileContent = ({ date, view }) => {
        if (view === 'month') {
            const dayEvents = events.filter(event => isSameDay(new Date(event.date), date));
            if (dayEvents.length > 0) {
                return (
                    <div className="flex justify-center mt-1">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                    </div>
                );
            }
        }
        return null;
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="w-full lg:w-1/2">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50">
                    <Calendar
                        onChange={setDate}
                        value={date}
                        className="w-full border-none font-sans !w-full"
                        tileContent={tileContent}
                        tileClassName={({ date, view }) => {
                            if (view === 'month') {
                                const hasEvents = events.some(event => isSameDay(new Date(event.date), date));
                                return hasEvents ? 'text-primary font-bold' : null;
                            }
                        }}
                    />
                </div>
            </div>

            <div className="w-full lg:w-1/2">
                <div className="bg-surface rounded-2xl border border-border/50 p-6 min-h-[400px]">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <CalendarIcon className="text-primary" size={24} />
                        Events on {format(date, 'MMMM d, yyyy')}
                    </h3>

                    {selectedDateEvents.length > 0 ? (
                        <div className="space-y-4">
                            {selectedDateEvents.map(event => (
                                <div key={event.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                    {event.photoURL && (
                                        <div className="aspect-video w-full mb-3 rounded-lg overflow-hidden relative bg-gray-100">
                                            <img
                                                src={event.photoURL}
                                                alt={event.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <h4 className="font-bold text-lg text-primary mb-2">{event.title}</h4>
                                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                                        <span className="flex items-center gap-1">
                                            <Clock size={14} />
                                            {format(new Date(event.date), 'EEEE')}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <MapPin size={14} />
                                            Temple Premises
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 line-clamp-2">
                                        {event.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            <p>{t('events.no_events_date', { date: format(date, 'MMMM d') })}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TempleCalendar;
