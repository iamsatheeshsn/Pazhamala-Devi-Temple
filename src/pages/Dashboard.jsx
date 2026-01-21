import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { Trash2, Edit2, Plus, Calendar } from 'lucide-react';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('members'); // 'members' | 'events'

    // Members State
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState(null);
    const [memberFormData, setMemberFormData] = useState({ name: '', role: 'Member', phone: '', email: '' });

    // Events State
    const [events, setEvents] = useState([]);
    const [loadingEvents, setLoadingEvents] = useState(false);
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [eventFormData, setEventFormData] = useState({ title: '', date: '', description: '' });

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

    const handleMemberSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingMemberId) {
                await updateDoc(doc(db, "members", editingMemberId), memberFormData);
            } else {
                await addDoc(collection(db, "members"), memberFormData);
            }
            setIsMemberModalOpen(false);
            setMemberFormData({ name: '', role: 'Member', phone: '', email: '' });
            setEditingMemberId(null);
            fetchMembers();
        } catch (error) {
            console.error("Error saving member:", error);
        }
    };

    const handleEditMember = (member) => {
        setMemberFormData({ name: member.name, role: member.role, phone: member.phone || '', email: member.email || '' });
        setEditingMemberId(member.id);
        setIsMemberModalOpen(true);
    };

    const handleDeleteMember = async (id) => {
        if (window.confirm('Are you sure you want to delete this member?')) {
            await deleteDoc(doc(db, "members", id));
            fetchMembers();
        }
    };

    const openNewMemberModal = () => {
        setMemberFormData({ name: '', role: 'Member', phone: '', email: '' });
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
            setIsEventModalOpen(false);
            setEventFormData({ title: '', date: '', description: '' });
            fetchEvents();
        } catch (error) {
            console.error("Error adding event:", error);
        }
    }

    const handleDeleteEvent = async (id) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            await deleteDoc(doc(db, "events", id));
            fetchEvents();
        }
    }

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
                                            <div>
                                                <h3 className="font-bold text-lg flex items-center gap-2">
                                                    {member.name}
                                                    {['President', 'Secretary', 'Treasurer'].includes(member.role) && (
                                                        <span className="text-xs bg-accent text-primary px-2 py-0.5 rounded-full uppercase">{member.role}</span>
                                                    )}
                                                </h3>
                                                <p className="text-sm text-text-muted">{member.role} • {member.phone}</p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleEditMember(member)} className="p-2 text-text-muted hover:text-primary transition-colors"><Edit2 size={18} /></button>
                                                <button onClick={() => handleDeleteMember(member.id)} className="p-2 text-text-muted hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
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
                                                <button onClick={() => handleDeleteEvent(event.id)} className="p-2 text-text-muted hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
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
                    <Input
                        label="Full Name"
                        value={memberFormData.name}
                        onChange={e => setMemberFormData({ ...memberFormData, name: e.target.value })}
                        required
                    />
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-text-muted">Role</label>
                        <select
                            className="border border-border rounded p-2 focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white"
                            value={memberFormData.role}
                            onChange={e => setMemberFormData({ ...memberFormData, role: e.target.value })}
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
                        value={memberFormData.phone}
                        onChange={e => setMemberFormData({ ...memberFormData, phone: e.target.value })}
                    />
                    <Input
                        label="Email (Optional)"
                        type="email"
                        value={memberFormData.email}
                        onChange={e => setMemberFormData({ ...memberFormData, email: e.target.value })}
                    />
                    <div className="flex justify-end gap-2 mt-4">
                        <Button type="button" variant="outline" onClick={() => setIsMemberModalOpen(false)}>Cancel</Button>
                        <Button type="submit">{editingMemberId ? 'Update' : 'Add Member'}</Button>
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

        </Layout>
    );
};

export default Dashboard;
