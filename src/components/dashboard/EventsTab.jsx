import React from 'react';
import Button from '../ui/Button';
import DataTable from '../ui/DataTable';
import { Edit2, Trash2, Plus, Calendar } from 'lucide-react';

const EventsTab = ({ events, loading, onAdd, onDelete }) => {
    const columns = [
        {
            header: "Date",
            accessor: "date",
            sortable: true,
            render: (event) => (
                <div className="flex items-center gap-2 font-medium text-gray-700">
                    <Calendar size={16} className="text-primary/70" />
                    {new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
            )
        },
        {
            header: "Event",
            accessor: "title",
            sortable: true,
            render: (event) => <div className="font-semibold text-lg text-primary">{event.title}</div>
        },
        {
            header: "Description",
            accessor: "description",
            render: (event) => <div className="text-sm text-gray-600 max-w-md line-clamp-2">{event.description}</div>
        },
        {
            header: "Actions",
            accessor: "id",
            render: (event) => (
                <div className="flex gap-2 justify-end">
                    {/* Edit event not implemented in original dashboard, could add later */}
                    <button
                        onClick={() => onDelete('event', event.id, event.title)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete Event"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-border">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Events Management</h2>
                    <p className="text-text-muted mt-1">Schedule and manage upcoming events</p>
                </div>
                <Button onClick={onAdd} className="shadow-lg hover:shadow-xl transition-shadow">
                    <Plus size={18} className="mr-2" /> Add Event
                </Button>
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading events...</div>
            ) : (
                <DataTable
                    data={events}
                    columns={columns}
                    searchable={true}
                    pagination={true}
                    pageSize={10}
                    emptyMessage="No events scheduled."
                />
            )}
        </div>
    );
};

export default EventsTab;
