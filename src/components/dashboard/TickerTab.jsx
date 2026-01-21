import React from 'react';
import Button from '../ui/Button';
import DataTable from '../ui/DataTable';
import { Trash2, ToggleLeft, ToggleRight, Bell } from 'lucide-react';

const TickerTab = ({ tickers, loading, onAdd, onDelete, onToggleStatus, tickerText, setTickerText }) => {
    const columns = [
        {
            header: "Status",
            accessor: "isActive",
            render: (item) => (
                <button
                    onClick={() => onToggleStatus(item)}
                    className={`transition-colors ${item.isActive ? 'text-green-600' : 'text-gray-400'}`}
                    title={item.isActive ? 'Active' : 'Inactive'}
                >
                    {item.isActive ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
            )
        },
        {
            header: "Message",
            accessor: "text",
            render: (item) => <span className="text-gray-800 font-medium">{item.text}</span>
        },
        {
            header: "Actions",
            accessor: "id",
            render: (item) => (
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Ticker Notifications</h2>
                    <p className="text-text-muted mt-1">Manage scrolling announcements</p>
                </div>

                <form onSubmit={onAdd} className="flex gap-4">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Enter notification text..."
                            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            value={tickerText}
                            onChange={(e) => setTickerText(e.target.value)}
                        />
                        <Bell className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                    <Button type="submit" className="shadow-md">Add Notification</Button>
                </form>
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading tickers...</div>
            ) : (
                <DataTable
                    data={tickers}
                    columns={columns}
                    searchable={true}
                    pagination={true}
                    pageSize={5}
                    emptyMessage="No active notifications."
                />
            )}
        </div>
    );
};

export default TickerTab;
