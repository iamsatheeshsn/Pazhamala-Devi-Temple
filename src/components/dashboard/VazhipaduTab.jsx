import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import DataTable from '../ui/DataTable';
import { Plus, Edit2, Trash2, IndianRupee, Calendar, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { showDeleteConfirm } from '../../utils/alert';

const NAKSHATRAS = [
    "Ashwathi", "Bharani", "Karthika", "Rohini", "Makayiram", "Thiruvathira", "Punartham", "Pooyam", "Ayilyam",
    "Makam", "Pooram", "Uthram", "Atham", "Chithira", "Chothi", "Vishakham", "Anizham", "Thrikketta",
    "Moolam", "Pooraadam", "Uthraadam", "Thiruvonam", "Avittam", "Chathayam", "Poororuttathi", "Uthrattathi", "Revathi"
];

const VazhipaduTab = () => {
    const [bookings, setBookings] = useState([]);
    const [poojas, setPoojas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        name: '',
        star: '',
        poojaId: '',
        poojaName: '',
        amount: '',
        receiptNo: '',
        status: 'Pending' // Pending, Completed
    });

    useEffect(() => {
        fetchBookings();
        fetchPoojaList();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, "vazhipadu_bookings"), orderBy("date", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBookings(list);
        } catch (e) {
            console.error("Error fetching vazhipadu:", e);
            toast.error("Failed to load booking list");
        } finally {
            setLoading(false);
        }
    };

    const fetchPoojaList = async () => {
        try {
            const q = query(collection(db, "pooja_master"), orderBy("name", "asc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPoojas(list);
        } catch (e) {
            console.error("Error fetching pooja list:", e);
        }
    };

    const handlePoojaSelect = (e) => {
        const selectedId = e.target.value;
        const selectedPooja = poojas.find(p => p.id === selectedId);

        if (selectedPooja) {
            setFormData(prev => ({
                ...prev,
                poojaId: selectedId,
                poojaName: selectedPooja.name,
                amount: selectedPooja.rate
            }));
        } else {
            setFormData(prev => ({ ...prev, poojaId: '', poojaName: '', amount: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            const data = {
                ...formData,
                amount: Number(formData.amount),
                timestamp: Timestamp.now()
            };

            if (editingId) {
                await updateDoc(doc(db, "vazhipadu_bookings", editingId), data);
                toast.success('Booking updated successfully');
            } else {
                // Auto-generate receipt number if empty? For now, let user input or leave blank.
                await addDoc(collection(db, "vazhipadu_bookings"), data);
                toast.success('Booking added successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchBookings();
        } catch (error) {
            console.error(error);
            toast.error('Operation failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        const isConfirmed = await showDeleteConfirm("Delete this booking?");
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "vazhipadu_bookings", id));
            toast.success('Booking deleted');
            fetchBookings();
        } catch (error) {
            console.error(error);
            toast.error('Deletion failed');
        }
    };

    const resetForm = () => {
        setFormData({
            date: new Date().toISOString().split('T')[0],
            name: '',
            star: '',
            poojaId: '',
            poojaName: '',
            amount: '',
            receiptNo: '',
            status: 'Pending'
        });
        setEditingId(null);
    };

    const openModal = (booking = null) => {
        if (booking) {
            setFormData({ ...booking });
            setEditingId(booking.id);
        } else {
            resetForm();
        }
        setIsModalOpen(true);
    };

    const columns = [
        {
            header: "Date",
            accessor: "date",
            sortable: true,
            render: (row) => <span className="text-gray-600 font-medium">{row.date}</span>
        },
        {
            header: "Devotee Name",
            accessor: "name",
            render: (row) => (
                <div>
                    <div className="font-medium text-gray-800">{row.name}</div>
                    <div className="text-xs text-indigo-600 flex items-center gap-1">
                        <Star size={10} /> {row.star || 'No Star'}
                    </div>
                </div>
            )
        },
        {
            header: "Pooja",
            accessor: "poojaName",
            sortable: true
        },
        {
            header: "Amount",
            accessor: "amount",
            sortable: true,
            render: (row) => (
                <div className="flex items-center font-medium">
                    <IndianRupee size={12} className="mr-0.5" />
                    {row.amount}
                </div>
            )
        },
        {
            header: "Status",
            accessor: "status",
            render: (row) => (
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                    {row.status}
                </span>
            )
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
                        onClick={() => handleDelete(row.id)}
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
                    <h2 className="text-2xl font-bold text-gray-800">Vazhipadu Bookings</h2>
                    <p className="text-sm text-text-muted">Manage daily offerings and bookings</p>
                </div>
                <Button onClick={() => openModal()}>
                    <Plus size={18} className="mr-2" /> New Booking
                </Button>
            </div>

            <DataTable
                data={bookings}
                columns={columns}
                searchable={true}
                pagination={true}
                pageSize={10}
                emptyMessage="No bookings found."
            />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Booking" : "New Booking"}>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <Input
                                label="Date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <Input
                                label="Receipt No. (Optional)"
                                value={formData.receiptNo}
                                onChange={(e) => setFormData({ ...formData, receiptNo: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="md:col-span-2">
                            <Input
                                label="Devotee Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">Nakshatra (Star)</label>
                            <select
                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                value={formData.star}
                                onChange={(e) => setFormData({ ...formData, star: e.target.value })}
                            >
                                <option value="">Select Star</option>
                                {NAKSHATRAS.map(star => (
                                    <option key={star} value={star}>{star}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">Pooja Item</label>
                            <select
                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                value={formData.poojaId}
                                onChange={handlePoojaSelect}
                                required
                            >
                                <option value="">Select Pooja</option>
                                {poojas.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} - ₹{p.rate}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <Input
                                label="Amount (₹)"
                                type="number"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">Status</label>
                            <select
                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="Pending">Pending</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={uploading}>
                        {uploading ? 'Processing...' : (editingId ? 'Update Booking' : 'Book Now')}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default VazhipaduTab;
