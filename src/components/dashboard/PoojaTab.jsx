import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import DataTable from '../ui/DataTable';
import { Plus, Edit2, Trash2, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import { showDeleteConfirm } from '../../utils/alert';

const PoojaTab = () => {
    const [poojas, setPoojas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', rate: '', description: '' });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchPoojas();
    }, []);

    const fetchPoojas = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, "pooja_master"), orderBy("name", "asc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPoojas(list);
        } catch (e) {
            console.error("Error fetching poojas:", e);
            toast.error("Failed to load pooja list");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            const data = {
                ...formData,
                rate: Number(formData.rate),
                timestamp: Timestamp.now()
            };

            if (editingId) {
                await updateDoc(doc(db, "pooja_master", editingId), data);
                toast.success('Pooja updated successfully');
            } else {
                await addDoc(collection(db, "pooja_master"), data);
                toast.success('Pooja added successfully');
            }
            setIsModalOpen(false);
            setFormData({ name: '', rate: '', description: '' });
            setEditingId(null);
            fetchPoojas();
        } catch (error) {
            console.error(error);
            toast.error('Operation failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id, name) => {
        const isConfirmed = await showDeleteConfirm(`Delete pooja "${name}"?`);
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "pooja_master", id));
            toast.success('Pooja deleted');
            fetchPoojas();
        } catch (error) {
            console.error(error);
            toast.error('Deletion failed');
        }
    };

    const openModal = (pooja = null) => {
        if (pooja) {
            setFormData({ name: pooja.name, rate: pooja.rate, description: pooja.description || '' });
            setEditingId(pooja.id);
        } else {
            setFormData({ name: '', rate: '', description: '' });
            setEditingId(null);
        }
        setIsModalOpen(true);
    };

    const columns = [
        {
            header: "Pooja Name",
            accessor: "name",
            sortable: true,
            render: (row) => <span className="font-medium text-gray-800">{row.name}</span>
        },
        {
            header: "Rate",
            accessor: "rate",
            sortable: true,
            render: (row) => (
                <div className="flex items-center text-primary font-bold">
                    <IndianRupee size={14} className="mr-0.5" />
                    {row.rate}
                </div>
            )
        },
        {
            header: "Description",
            accessor: "description",
            render: (row) => <span className="text-gray-500 text-sm truncate max-w-xs block">{row.description || '-'}</span>
        },
        {
            header: "Actions",
            accessor: "id",
            render: (row) => (
                <div className="flex gap-2">
                    <button
                        onClick={() => openModal(row)}
                        className="p-2 rounded-full hover:bg-blue-50 text-blue-600 transition-colors"
                        title="Edit"
                    >
                        <Edit2 size={18} />
                    </button>
                    <button
                        onClick={() => handleDelete(row.id, row.name)}
                        className="p-2 rounded-full hover:bg-red-50 text-red-500 transition-colors"
                        title="Delete"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-border">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Pooja Master List</h2>
                    <p className="text-sm text-text-muted">Manage available poojas and rates</p>
                </div>
                <Button onClick={() => openModal()}>
                    <Plus size={18} className="mr-2" /> Add Pooja
                </Button>
            </div>

            <DataTable
                data={poojas}
                columns={columns}
                searchable={true}
                pagination={true}
                pageSize={10}
                emptyMessage="No poojas found. Add one to get started."
            />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Pooja" : "Add Pooja"}>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="md:col-span-2">
                            <Input
                                label="Pooja Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <Input
                                label="Rate (₹)"
                                type="number"
                                value={formData.rate}
                                onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                                required
                                min="0"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                        <textarea
                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 h-24"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Details about the pooja..."
                        />
                    </div>
                    <Button type="submit" className="w-full" disabled={uploading}>
                        {uploading ? 'Saving...' : (editingId ? 'Update Pooja' : 'Add Pooja')}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default PoojaTab;
