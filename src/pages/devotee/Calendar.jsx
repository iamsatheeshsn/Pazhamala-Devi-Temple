import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import DevoteeLayout from '../../components/layout/DevoteeLayout';
import { getPanchangamData } from '../../utils/panchangam';
import { Calendar as CalendarIcon, Sunrise, Sunset, Flame, Moon, CloudSun } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TempleCalendar = () => {
    const { t } = useTranslation();
    const [value, setValue] = useState(new Date());

    const tileContent = ({ date, view }) => {
        if (view === 'month') {
            const { events } = getPanchangamData(date);
            if (events && events.length > 0) {
                return (
                    <div className="flex justify-center mt-1">
                        <div className="h-1.5 w-1.5 rounded-full bg-orange-500"></div>
                    </div>
                );
            }
        }
        return null;
    };

    const tileClassName = ({ date, view }) => {
        if (view === 'month') {
            const { events } = getPanchangamData(date);
            if (events && events.some(e => e.includes("Pournami") || e.includes("Festival"))) {
                return 'bg-orange-50 font-bold text-orange-700 rounded-lg';
            }
        }
        return null;
    };

    const selectedDayData = getPanchangamData(value);

    return (
        <DevoteeLayout>
            <div className="bg-white min-h-screen pb-12">
                <div className="bg-gradient-to-r from-orange-50 to-orange-100 border-b border-orange-200 px-8 py-12">
                    <div className="max-w-7xl mx-auto">
                        <h1 className="text-3xl font-extrabold text-gray-900 font-serif flex items-center gap-3">
                            <CalendarIcon className="text-orange-600" size={32} />
                            Temple Calendar (Panchangam)
                        </h1>
                        <p className="text-lg text-gray-600 mt-2">
                            Check auspicious times, festivals, and fasts.
                        </p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-8 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Calendar View */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                                <style>{`
                                    .react-calendar { 
                                        width: 100%; 
                                        border: none; 
                                        font-family: inherit;
                                    }
                                    .react-calendar__tile {
                                        padding: 1.5em 0.5em;
                                        border-radius: 0.75rem;
                                    }
                                    .react-calendar__tile--active {
                                        background: #f97316 !important;
                                        color: white !important;
                                    }
                                    .react-calendar__tile--now {
                                        background: #fff7ed;
                                        color: #c2410c;
                                        border: 1px solid #fdba74;
                                    }
                                    .react-calendar__navigation button {
                                        font-size: 1.25rem;
                                        font-weight: 600;
                                        color: #431407;
                                    }
                                `}</style>
                                <Calendar
                                    onChange={setValue}
                                    value={value}
                                    tileContent={tileContent}
                                    tileClassName={tileClassName}
                                    className="w-full text-gray-700"
                                />
                            </div>
                        </div>

                        {/* Details View */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-8">
                                <h2 className="text-xl font-bold font-serif text-gray-900 border-b border-gray-100 pb-4 mb-4">
                                    {value.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </h2>

                                <div className="space-y-6">
                                    {/* Events */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Special Events</h3>
                                        {selectedDayData.events.length > 0 ? (
                                            <ul className="space-y-2">
                                                {selectedDayData.events.map((event, idx) => (
                                                    <li key={idx} className="flex items-center gap-2 text-orange-700 bg-orange-50 px-3 py-2 rounded-lg font-medium">
                                                        <Flame size={16} />
                                                        {event}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-gray-500 italic">No special events today.</p>
                                        )}
                                    </div>

                                    {/* Panchangam Details */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Panchangam</h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <Moon size={18} className="text-indigo-500" />
                                                    <span>Tithi</span>
                                                </div>
                                                <span className="font-medium text-gray-900">{selectedDayData.tithi}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-gray-700">
                                                    <span className="w-4 h-4 flex items-center justify-center text-xs font-bold bg-pink-100 text-pink-600 rounded-full">N</span>
                                                    <span>Nakshatra</span>
                                                </div>
                                                <span className="font-medium text-gray-900">{selectedDayData.nakshatra}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Sun & Rahu */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Timings</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-100">
                                                <div className="flex items-center gap-2 text-yellow-700 mb-1">
                                                    <Sunrise size={16} />
                                                    <span className="text-xs font-bold">Sunrise</span>
                                                </div>
                                                <p className="font-semibold text-gray-900">{selectedDayData.sunData.sunrise}</p>
                                            </div>
                                            <div className="bg-orange-50 p-3 rounded-xl border border-orange-100">
                                                <div className="flex items-center gap-2 text-orange-700 mb-1">
                                                    <Sunset size={16} />
                                                    <span className="text-xs font-bold">Sunset</span>
                                                </div>
                                                <p className="font-semibold text-gray-900">{selectedDayData.sunData.sunset}</p>
                                            </div>
                                            <div className="col-span-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                                                <div className="flex items-center gap-2 text-gray-600 mb-1">
                                                    <CloudSun size={16} />
                                                    <span className="text-xs font-bold">Rahu Kalam</span>
                                                </div>
                                                <p className="font-semibold text-gray-900">
                                                    {selectedDayData.rahuKalam.start} - {selectedDayData.rahuKalam.end}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DevoteeLayout>
    );
};

export default TempleCalendar;
