import React from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import DataTable from '../ui/DataTable';
import { User as UserIcon, Edit2, Trash2, Plus } from 'lucide-react';

const MembersTab = ({ members, loading, onAdd, onEdit, onDelete }) => {
    const columns = [
        {
            header: "Photo",
            accessor: "photoURL",
            render: (member) => (
                <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                    {member.photoURL ? (
                        <img src={member.photoURL} alt={member.name} className="h-full w-full object-cover" />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                            <UserIcon size={20} />
                        </div>
                    )}
                </div>
            )
        },
        {
            header: "Name",
            accessor: "name",
            sortable: true,
            render: (member) => (
                <div>
                    <div className="font-semibold text-gray-900">{member.name}</div>
                    {['President', 'Secretary', 'Treasurer'].includes(member.role) && (
                        <span className="text-[10px] bg-accent/20 text-primary-light px-2 py-0.5 rounded-full uppercase font-bold tracking-wide">
                            {member.role}
                        </span>
                    )}
                </div>
            )
        },
        {
            header: "Role",
            accessor: "role",
            sortable: true
        },
        {
            header: "Contact",
            accessor: "phone",
            render: (member) => (
                <div className="text-xs text-gray-500">
                    <div>{member.phone}</div>
                    <div>{member.email}</div>
                </div>
            )
        },
        {
            header: "Actions",
            accessor: "id",
            render: (member) => (
                <div className="flex gap-2 justify-end">
                    <button
                        onClick={() => onEdit(member)}
                        className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/10 rounded transition-colors"
                        title="Edit Member"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => onDelete('member', member.id, member.name)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete Member"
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
                    <h2 className="text-2xl font-bold text-gray-800">Main Committee</h2>
                    <p className="text-text-muted mt-1">Manage executive committee members</p>
                </div>
                <Button onClick={onAdd} className="shadow-lg hover:shadow-xl transition-shadow">
                    <Plus size={18} className="mr-2" /> Add Member
                </Button>
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading members...</div>
            ) : (
                <DataTable
                    data={members}
                    columns={columns}
                    searchable={true}
                    pagination={true}
                    pageSize={8}
                    emptyMessage="No committee members found."
                />
            )}
        </div>
    );
};

export default MembersTab;
