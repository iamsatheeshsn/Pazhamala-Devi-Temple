import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import DataTable from '../ui/DataTable';
import { Plus, Edit2, Trash2, Calendar, Image as ImageIcon, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import imageCompression from 'browser-image-compression';
import { showDeleteConfirm } from '../../utils/alert';

const EventsTab = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ title: '', date: '', description: '', photoURL: '' });
    const [photoFile, setPhotoFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, "events"), orderBy("date", "asc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setEvents(list);
        } catch (e) {
            console.error("Error fetching events:", e);
            toast.error("Failed to load events");
        } finally {
            setLoading(false);
        }
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => resolve(fileReader.result);
            fileReader.onerror = (error) => reject(error);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            let photoURL = formData.photoURL;

            if (photoFile) {
                try {
                    const options = { maxSizeMB: 0.8, maxWidthOrHeight: 1200, useWebWorker: true, fileType: 'image/jpeg' };
                    let processedFile = await imageCompression(photoFile, options);
                    photoURL = await convertToBase64(processedFile);
                } catch (err) {
                    console.error("Image processing failed", err);
                    toast.error("Failed to process image");
                    setUploading(false);
                    return;
                }
            }

            const data = {
                ...formData,
                photoURL,
                timestamp: Timestamp.now()
            };

            if (editingId) {
                await updateDoc(doc(db, "events", editingId), data);
                toast.success('Event updated successfully');
            } else {
                await addDoc(collection(db, "events"), data);
                toast.success('Event added successfully');
            }
            setIsModalOpen(false);
            resetForm();
            fetchEvents();
        } catch (error) {
            console.error(error);
            toast.error('Operation failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id, title) => {
        const isConfirmed = await showDeleteConfirm(`Delete event "${title}"?`);
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "events", id));
            toast.success('Event deleted');
            fetchEvents();
        } catch (error) {
            console.error(error);
            toast.error('Deletion failed');
        }
    };

    const resetForm = () => {
        setFormData({ title: '', date: '', description: '', photoURL: '' });
        setPhotoFile(null);
        setEditingId(null);
    };

    const openModal = (event = null) => {
        if (event) {
            setFormData({
                title: event.title,
                date: event.date,
                description: event.description || '',
                photoURL: event.photoURL || ''
            });
            setEditingId(event.id);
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
            render: (row) => (
                <div className="flex items-center gap-2 font-medium text-gray-700">
                    <Calendar size={16} className="text-primary/70" />
                    {new Date(row.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
            )
        },
        {
            header: "Event",
            accessor: "title",
            sortable: true,
            render: (row) => (
                <div className="flex items-center gap-3">
                    {row.photoURL ? (
                        <img src={row.photoURL} alt={row.title} className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <Calendar size={18} />
                        </div>
                    )}
                    <span className="font-semibold text-lg text-primary">{row.title}</span>
                </div>
            )
        },
        {
            header: "Description",
            accessor: "description",
            render: (row) => <div className="text-sm text-gray-600 max-w-xs truncate">{row.description}</div>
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
                        onClick={() => handleDelete(row.id, row.title)}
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
                    <h2 className="text-2xl font-bold text-gray-800">Events Management</h2>
                    <p className="text-sm text-text-muted">Schedule and manage upcoming events</p>
                </div>
                <Button onClick={() => openModal()}>
                    <Plus size={18} className="mr-2" /> Add Event
                </Button>
            </div>

            <DataTable
                data={events}
                columns={columns}
                searchable={true}
                pagination={true}
                pageSize={10}
                emptyMessage="No events scheduled. Add one to get started."
            />

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Event" : "Add Event"}>
                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Image Upload - Compact */}
                    <div className="flex justify-center mb-3">
                        <div className="relative group w-full">
                            <div className="w-full h-32 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center overflow-hidden transition-colors hover:border-primary/50 hover:bg-primary/5">
                                {(photoFile || formData.photoURL) ? (
                                    <img
                                        src={photoFile ? URL.createObjectURL(photoFile) : formData.photoURL}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="text-center p-2">
                                        <ImageIcon className="mx-auto h-8 w-8 text-gray-400 mb-1" />
                                        <p className="text-xs text-gray-500">Upload Image</p>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setPhotoFile(e.target.files[0])}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                {(photoFile || formData.photoURL) && (
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                        <Upload className="text-white h-6 w-6" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2">
                            <Input
                                label="Event Title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="col-span-1">
                            <Input
                                label="Date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 h-20 text-sm"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Event details..."
                            required
                        />
                    </div>

                    <Button type="submit" className="w-full" disabled={uploading}>
                        {uploading ? 'Start Uploading...' : (editingId ? 'Update Event' : 'Publish Event')}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default EventsTab;
