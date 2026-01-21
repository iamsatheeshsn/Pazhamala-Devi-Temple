import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { Trash2, Edit2, Plus, Calendar, Upload, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ui/ConfirmModal';
import imageCompression from 'browser-image-compression';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('members'); // 'members' | 'events'

    // Members State
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState(null);
    const [formData, setFormData] = useState({ name: '', role: 'Member', phone: '', email: '', photoURL: '' });
    const [photoFile, setPhotoFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Events State
    const [events, setEvents] = useState([]);
    const [loadingEvents, setLoadingEvents] = useState(false);
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [eventFormData, setEventFormData] = useState({ title: '', date: '', description: '' });

    // Confirmation State
    const [confirmState, setConfirmState] = useState({ isOpen: false, type: null, id: null, title: '' });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (activeTab === 'members') fetchMembers();
        if (activeTab === 'events') fetchEvents();
    }, [activeTab]);

    // --- Member Functions ---
    const fetchMembers = async () => {
        try {
            setLoadingMembers(true);
            const querySnapshot = await getDocs(collection(db, "members"));
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMembers(list);
        } catch (e) {
            console.error("Error fetching members:", e);
        } finally {
            setLoadingMembers(false);
        }
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onload = () => {
                resolve(fileReader.result);
            };
            fileReader.onerror = (error) => {
                reject(error);
            };
        });
    };

    const handleMemberSubmit = async (e) => {
        e.preventDefault();
        try {
            let photoURL = formData.photoURL;

            if (photoFile) {
                setUploading(true);
                try {
                    // Compression Options
                    const options = {
                        maxSizeMB: 0.7, // Target size ~700KB
                        maxWidthOrHeight: 1200, // Resize if too huge
                        useWebWorker: true,
                        fileType: 'image/jpeg' // Normalize to JPEG
                    };

                    let processedFile = photoFile;

                    // Only compress if larger than 700KB
                    if (photoFile.size > 0.7 * 1024 * 1024) {
                        try {
                            processedFile = await imageCompression(photoFile, options);
                            // console.log(`compressedFile size ${processedFile.size / 1024 / 1024} MB`); // Optional debug
                        } catch (error) {
                            console.error("Compression ended with error:", error);
                            toast.error("Could not compress image.");
                            setUploading(false);
                            return;
                        }
                    }

                    // Final check after compression
                    if (processedFile.size > 800 * 1024) {
                        toast.error("Image is still too large after compression. Please choose a simpler image.");
                        setUploading(false);
                        return;
                    }

                    photoURL = await convertToBase64(processedFile);
                } catch (err) {
                    console.error("Image processing failed", err);
                    toast.error("Failed to process image");
                    setUploading(false);
                    return;
                }
                setUploading(false);
            }

            const memberData = { ...formData, photoURL };

            if (editingMemberId) {
                await updateDoc(doc(db, "members", editingMemberId), memberData);
                toast.success('Member updated successfully');
            } else {
                await addDoc(collection(db, "members"), memberData);
                toast.success('Member added successfully');
            }
            setIsMemberModalOpen(false);
            setFormData({ name: '', role: 'Member', phone: '', email: '', photoURL: '' });
            setPhotoFile(null);
            setEditingMemberId(null);
            fetchMembers();
        } catch (error) {
            console.error("Error saving member:", error);
            toast.error('Error saving member');
            setUploading(false);
        }
    };

    const handleEditMember = (member) => {
        setFormData({ name: member.name, role: member.role, phone: member.phone || '', email: member.email || '', photoURL: member.photoURL || '' });
        setPhotoFile(null);
        setEditingMemberId(member.id);
        setIsMemberModalOpen(true);
    };
    const handleDeleteClick = (type, id, name) => {
        setConfirmState({
            isOpen: true,
            type, // 'member' or 'event'
            id,
            title: name || 'this item'
        });
    };

    const executeDelete = async () => {
        if (!confirmState.id) return;

        setIsDeleting(true);
        try {
            if (confirmState.type === 'member') {
                await deleteDoc(doc(db, "members", confirmState.id));
                toast.success('Member deleted successfully');
                fetchMembers();
            } else if (confirmState.type === 'event') {
                await deleteDoc(doc(db, "events", confirmState.id));
                toast.success('Event deleted successfully');
                fetchEvents();
            }
            setConfirmState({ ...confirmState, isOpen: false });
        } catch (error) {
            console.error(error);
            toast.error(`Failed to delete ${confirmState.type}`);
        } finally {
            setIsDeleting(false);
        }
    };

    const openNewMemberModal = () => {
        setFormData({ name: '', role: 'Member', phone: '', email: '', photoURL: '' });
        setPhotoFile(null);
        setEditingMemberId(null);
        setIsMemberModalOpen(true);
    }

    // --- Event Functions ---
    const fetchEvents = async () => {
        try {
            setLoadingEvents(true);
            const q = query(collection(db, "events"), orderBy("date", "asc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setEvents(list);
        } catch (e) {
            console.error("Error fetching events:", e);
        } finally {
            setLoadingEvents(false);
        }
    };

    const handleEventSubmit = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, "events"), {
                ...eventFormData,
                timestamp: Timestamp.now()
            });
            toast.success('Event published successfully');
            setIsEventModalOpen(false);
            setEventFormData({ title: '', date: '', description: '' });
            fetchEvents();
        } catch (error) {
            console.error("Error adding event:", error);
            toast.error('Failed to publish event');
        }
    }

    // Function replaced by generic handleDeleteClick
    // const handleDeleteEvent = ...

    return (
        <Layout>
            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar / Tabs */}
                <div className="w-full md:w-64 flex flex-col gap-2">
                    <Card className="p-4">
                        <h2 className="font-bold text-lg mb-4 px-2">Admin Panel</h2>
                        <button
                            onClick={() => setActiveTab('members')}
                            className={`w-full text-left px-4 py-2 rounded transition-colors ${activeTab === 'members' ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}
                        >
                            Committee Members
                        </button>
                        <button
                            onClick={() => setActiveTab('events')}
                            className={`w-full text-left px-4 py-2 rounded transition-colors ${activeTab === 'events' ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}
                        >
                            Events Management
                        </button>
                    </Card>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    {activeTab === 'members' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold">Committee Members</h2>
                                <Button onClick={openNewMemberModal}><Plus size={18} className="mr-2" /> Add Member</Button>
                            </div>

                            {loadingMembers ? <p>Loading members...</p> : (
                                <div className="grid gap-4">
                                    {members.map(member => (
                                        <Card key={member.id} className="flex justify-between items-center p-4">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-border">
                                                    {member.photoURL ? (
                                                        <img src={member.photoURL} alt={member.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                                                            <UserIcon size={24} />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg flex items-center gap-2">
                                                        {member.name}
                                                        {['President', 'Secretary', 'Treasurer'].includes(member.role) && (
                                                            <span className="text-xs bg-accent text-primary px-2 py-0.5 rounded-full uppercase">{member.role}</span>
                                                        )}
                                                    </h3>
                                                    <p className="text-sm text-text-muted">{member.role} • {member.phone}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleEditMember(member)} className="p-2 text-text-muted hover:text-primary transition-colors"><Edit2 size={18} /></button>
                                                <button onClick={() => handleDeleteClick('member', member.id, member.name)} className="p-2 text-text-muted hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
                                            </div>
                                        </Card>
                                    ))}
                                    {members.length === 0 && <p className="text-text-muted italic">No committee members added yet.</p>}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'events' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold">Events Management</h2>
                                <Button onClick={() => {
                                    setEventFormData({ title: '', date: '', description: '' });
                                    setIsEventModalOpen(true);
                                }}><Plus size={18} className="mr-2" /> Add Event</Button>
                            </div>

                            {loadingEvents ? <p>Loading events...</p> : (
                                <div className="grid gap-4">
                                    {events.map(event => (
                                        <Card key={event.id} className="flex justify-between items-center p-4">
                                            <div>
                                                <h3 className="font-bold text-lg">{event.title}</h3>
                                                <p className="text-sm text-text-muted">{new Date(event.date).toLocaleDateString()} • {event.description}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleDeleteClick('event', event.id, event.title)} className="p-2 text-text-muted hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
                                            </div>
                                        </Card>
                                    ))}
                                    {events.length === 0 && <p className="text-text-muted italic">No events scheduled.</p>}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={isMemberModalOpen}
                onClose={() => setIsMemberModalOpen(false)}
                title={editingMemberId ? "Edit Member" : "Add Committee Member"}
            >
                <form onSubmit={handleMemberSubmit} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Column 1: Photo */}
                        <div className="flex flex-col items-center justify-start pt-2">
                            <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center mb-2 relative group">
                                {photoFile ? (
                                    <img src={URL.createObjectURL(photoFile)} alt="Preview" className="h-full w-full object-cover" />
                                ) : formData.photoURL ? (
                                    <img src={formData.photoURL} alt="Current" className="h-full w-full object-cover" />
                                ) : (
                                    <Upload className="text-gray-400" size={32} />
                                )}

                                <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                    <span className="text-white text-xs">Change</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files[0]) setPhotoFile(e.target.files[0]);
                                        }}
                                    />
                                </label>
                            </div>
                            <span className="text-xs text-text-muted">Upload Photo (Optional)</span>
                        </div>

                        {/* Column 2 & 3: Fields */}
                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <Input
                                    label="Full Name"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-medium text-text-muted">Role</label>
                                <select
                                    className="border border-border rounded p-2 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="Member">Member</option>
                                    <option value="President">President</option>
                                    <option value="Secretary">Secretary</option>
                                    <option value="Treasurer">Treasurer</option>
                                    <option value="Volunteer">Volunteer</option>
                                </select>
                            </div>

                            <Input
                                label="Phone Number"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            />

                            <div className="sm:col-span-2">
                                <Input
                                    label="Email (Optional)"
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-border">
                        <Button type="button" variant="outline" onClick={() => setIsMemberModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={uploading}>
                            {uploading ? 'Processing...' : (editingMemberId ? 'Update' : 'Add Member')}
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={isEventModalOpen}
                onClose={() => setIsEventModalOpen(false)}
                title="Add New Event"
            >
                <form onSubmit={handleEventSubmit} className="flex flex-col gap-4">
                    <Input
                        label="Event Title"
                        value={eventFormData.title}
                        onChange={e => setEventFormData({ ...eventFormData, title: e.target.value })}
                        required
                    />
                    <Input
                        label="Date"
                        type="date"
                        value={eventFormData.date}
                        onChange={e => setEventFormData({ ...eventFormData, date: e.target.value })}
                        required
                    />
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-text-muted">Description</label>
                        <textarea
                            className="border border-border rounded p-2 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
                            rows="3"
                            value={eventFormData.description}
                            onChange={e => setEventFormData({ ...eventFormData, description: e.target.value })}
                            required
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={() => setIsEventModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Publish Event</Button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                isOpen={confirmState.isOpen}
                onClose={() => setConfirmState({ ...confirmState, isOpen: false })}
                onConfirm={executeDelete}
                title="Confirm Delete"
                message={`Are you sure you want to delete "${confirmState.title}"? This action cannot be undone.`}
                isLoading={isDeleting}
            />

        </Layout>
    );
};

export default Dashboard;
