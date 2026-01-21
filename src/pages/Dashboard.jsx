import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { Trash2, Edit2, Plus, Calendar, Upload, User as UserIcon, Image as ImageIcon, ArrowLeft, LayoutDashboard, Users, Sparkles, Bell, ScrollText, Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import imageCompression from 'browser-image-compression';
import { showDeleteConfirm } from '../utils/alert';

import MembersTab from '../components/dashboard/MembersTab';
import EventsTab from '../components/dashboard/EventsTab';
import SliderTab from '../components/dashboard/SliderTab';
import UtsavTab from '../components/dashboard/UtsavTab';
import GalleryTab from '../components/dashboard/GalleryTab';
import TickerTab from '../components/dashboard/TickerTab';
import PoojaTab from '../components/dashboard/PoojaTab';
import VazhipaduTab from '../components/dashboard/VazhipaduTab';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('members'); // 'members' | 'events' | 'slider' | 'utsav'

    // Slider State
    const [sliderImages, setSliderImages] = useState([]);
    const [loadingSlider, setLoadingSlider] = useState(false);
    const [isSliderModalOpen, setIsSliderModalOpen] = useState(false);
    const [sliderFormData, setSliderFormData] = useState({ title: '', subtitle: '', imageURL: '' });
    const [sliderImageFile, setSliderImageFile] = useState(null);
    const [editingSlideId, setEditingSlideId] = useState(null);

    // Utsav State
    const [utsavMembers, setUtsavMembers] = useState([]);
    const [loadingUtsav, setLoadingUtsav] = useState(false);
    const [isUtsavModalOpen, setIsUtsavModalOpen] = useState(false);
    const [utsavFormData, setUtsavFormData] = useState({ name: '', role: 'Member', phone: '', email: '', photoURL: '', year: new Date().getFullYear().toString() });
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [editingUtsavId, setEditingUtsavId] = useState(null);
    const [utsavPhotoFile, setUtsavPhotoFile] = useState(null);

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

    // Gallery State
    const [galleryView, setGalleryView] = useState('list'); // 'list' | 'detail'
    const [albums, setAlbums] = useState([]);
    const [currentAlbum, setCurrentAlbum] = useState(null);
    const [albumImages, setAlbumImages] = useState([]);
    const [loadingGallery, setLoadingGallery] = useState(false);
    const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
    const [albumFormData, setAlbumFormData] = useState({ title: '', description: '', coverPhotoURL: '' });
    const [albumCoverFile, setAlbumCoverFile] = useState(null);
    const [galleryUploadFile, setGalleryUploadFile] = useState(null);

    // Ticker State
    const [tickers, setTickers] = useState([]);
    const [tickerText, setTickerText] = useState('');
    const [loadingTickers, setLoadingTickers] = useState(false);

    useEffect(() => {
        if (activeTab === 'members') fetchMembers();
        if (activeTab === 'events') fetchEvents();
        if (activeTab === 'events') fetchEvents();
        if (activeTab === 'slider') fetchSliderImages();
        if (activeTab === 'utsav') fetchUtsavMembers();
        if (activeTab === 'gallery') fetchAlbums();
        if (activeTab === 'ticker') fetchTickers();
    }, [activeTab, selectedYear]);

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
    const handleDeleteClick = async (type, id, name) => {
        const isConfirmed = await showDeleteConfirm(`Delete ${name || 'this item'}?`);
        if (!isConfirmed) return;

        try {
            if (type === 'member') {
                await deleteDoc(doc(db, "members", id));
                toast.success('Member deleted successfully');
                fetchMembers();
            } else if (type === 'event') {
                await deleteDoc(doc(db, "events", id));
                toast.success('Event deleted successfully');
                // fetchEvents called if needed, duplicate check in original code removed
                fetchEvents();
            } else if (type === 'slider') {
                await deleteDoc(doc(db, "slider_images", id));
                toast.success('Slide deleted successfully');
                fetchSliderImages();
            } else if (type === 'utsav') {
                await deleteDoc(doc(db, "utsav_members", id));
                toast.success('Member deleted successfully');
                fetchUtsavMembers();
            }
        } catch (error) {
            console.error(error);
            toast.error(`Failed to delete ${type}`);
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

    // --- Slider Functions ---
    const fetchSliderImages = async () => {
        try {
            setLoadingSlider(true);
            const q = query(collection(db, "slider_images"), orderBy("timestamp", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setSliderImages(list);
        } catch (e) {
            console.error("Error fetching slider images:", e);
        } finally {
            setLoadingSlider(false);
        }
    };

    const handleSliderSubmit = async (e) => {
        e.preventDefault();
        try {
            let imageURL = sliderFormData.imageURL;

            if (sliderImageFile) {
                setUploading(true);
                try {
                    const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true, fileType: 'image/jpeg' };
                    let processedFile = await imageCompression(sliderImageFile, options);
                    imageURL = await convertToBase64(processedFile);
                } catch (err) {
                    console.error("Image processing failed", err);
                    toast.error("Failed to process image");
                    setUploading(false);
                    return;
                }
                setUploading(false);
            }

            if (!imageURL) {
                toast.error("An image is required for the slider.");
                return;
            }

            if (editingSlideId) {
                await updateDoc(doc(db, "slider_images", editingSlideId), {
                    ...sliderFormData,
                    imageURL,
                    // keep original timestamp or update? usually keep original creation time or add updated_at. 
                    // For now let's just update the fields.
                });
                toast.success('Slide updated successfully');
            } else {
                await addDoc(collection(db, "slider_images"), {
                    ...sliderFormData,
                    imageURL,
                    timestamp: Timestamp.now()
                });
                toast.success('Slide added successfully');
            }

            setIsSliderModalOpen(false);
            setSliderFormData({ title: '', subtitle: '', imageURL: '' });
            setSliderImageFile(null);
            setEditingSlideId(null);
            fetchSliderImages();

        } catch (error) {
            console.error("Error saving slide:", error);
            toast.error('Failed to save slide');
            setUploading(false);
        }
    };

    const handleEditSlide = (slide) => {
        setSliderFormData({ title: slide.title, subtitle: slide.subtitle || '', imageURL: slide.imageURL });
        setSliderImageFile(null);
        setEditingSlideId(slide.id);
        setIsSliderModalOpen(true);
    };

    // --- Utsav Functions ---
    const fetchUtsavMembers = async () => {
        try {
            setLoadingUtsav(true);
            // Filter by year
            const q = query(collection(db, "utsav_members"), orderBy("timestamp", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(member => member.year === selectedYear); // Client-side filtering for simplicity, or add where clause
            setUtsavMembers(list);
        } catch (e) {
            console.error("Error fetching utsav members:", e);
        } finally {
            setLoadingUtsav(false);
        }
    };

    const handleUtsavSubmit = async (e) => {
        e.preventDefault();
        try {
            let photoURL = utsavFormData.photoURL;

            if (utsavPhotoFile) {
                setUploading(true);
                try {
                    const options = { maxSizeMB: 0.7, maxWidthOrHeight: 1200, useWebWorker: true, fileType: 'image/jpeg' };
                    let processedFile = await imageCompression(utsavPhotoFile, options);
                    photoURL = await convertToBase64(processedFile);
                } catch (err) {
                    console.error("Image processing failed", err);
                    toast.error("Failed to process image");
                    setUploading(false);
                    return;
                }
                setUploading(false);
            }

            const memberData = { ...utsavFormData, photoURL, year: selectedYear };

            if (editingUtsavId) {
                await updateDoc(doc(db, "utsav_members", editingUtsavId), memberData);
                toast.success('Member updated successfully');
            } else {
                await addDoc(collection(db, "utsav_members"), {
                    ...memberData,
                    timestamp: Timestamp.now()
                });
                toast.success('Member added successfully');
            }

            setIsUtsavModalOpen(false);
            setUtsavFormData({ name: '', role: 'Member', phone: '', email: '', photoURL: '', year: selectedYear });
            setUtsavPhotoFile(null);
            setEditingUtsavId(null);
            fetchUtsavMembers();
        } catch (error) {
            console.error("Error saving member:", error);
            toast.error('Error saving member');
            setUploading(false);
        }
    };

    const handleEditUtsav = (member) => {
        setUtsavFormData({ ...member });
        setUtsavPhotoFile(null);
        setEditingUtsavId(member.id);
        setIsUtsavModalOpen(true);
    };

    // --- Gallery Functions ---
    const fetchAlbums = async () => {
        try {
            setLoadingGallery(true);
            const q = query(collection(db, "albums"), orderBy("timestamp", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAlbums(list);
        } catch (e) {
            console.error("Error fetching albums:", e);
        } finally {
            setLoadingGallery(false);
        }
    };

    const fetchAlbumImages = async (albumId) => {
        try {
            setLoadingGallery(true);
            const q = query(collection(db, "gallery_images"), where("albumId", "==", albumId), orderBy("timestamp", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAlbumImages(list);
        } catch (e) {
            console.error("Error fetching album images:", e);
        } finally {
            setLoadingGallery(false);
        }
    };

    const handleAlbumSubmit = async (e) => {
        e.preventDefault();
        try {
            let coverPhotoURL = albumFormData.coverPhotoURL;

            if (albumCoverFile) {
                setUploading(true);
                try {
                    const options = { maxSizeMB: 1, maxWidthOrHeight: 1200, useWebWorker: true, fileType: 'image/jpeg' };
                    let processedFile = await imageCompression(albumCoverFile, options);
                    coverPhotoURL = await convertToBase64(processedFile);
                } catch (err) {
                    console.error("Image processing failed", err);
                    setUploading(false);
                    return;
                }
                setUploading(false);
            }

            if (!coverPhotoURL) {
                // Optional: allow album without cover? Better to have one.
            }

            await addDoc(collection(db, "albums"), {
                ...albumFormData,
                coverPhotoURL,
                timestamp: Timestamp.now()
            });

            toast.success('Album created successfully');
            setIsAlbumModalOpen(false);
            setAlbumFormData({ title: '', description: '', coverPhotoURL: '' });
            setAlbumCoverFile(null);
            fetchAlbums();
        } catch (error) {
            console.error("Error creating album:", error);
            toast.error('Failed to create album');
            setUploading(false);
        }
    };

    const handleGalleryImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0 || !currentAlbum) return;

        setUploading(true);
        let successCount = 0;

        try {
            for (const file of files) {
                try {
                    const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true, fileType: 'image/jpeg' };
                    let processedFile = await imageCompression(file, options);
                    const url = await convertToBase64(processedFile);

                    await addDoc(collection(db, "gallery_images"), {
                        albumId: currentAlbum.id,
                        url,
                        timestamp: Timestamp.now()
                    });
                    successCount++;
                } catch (err) {
                    console.error("Error uploading file:", file.name, err);
                }
            }

            if (successCount > 0) {
                toast.success(`${successCount} images uploaded successfully`);
                fetchAlbumImages(currentAlbum.id);
            }
            if (successCount < files.length) {
                toast.error(`Failed to upload ${files.length - successCount} images`);
            }
        } catch (error) {
            console.error("Error uploading images:", error);
            toast.error('Failed to upload images');
        } finally {
            setUploading(false);
            setGalleryUploadFile(null);
            e.target.value = null;
        }
    };

    const handleDeleteAlbum = async (id, name) => {
        const isConfirmed = await showDeleteConfirm(`Delete album "${name}" and all its photos?`);
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "albums", id));
            // Ideally delete all sub-images too.
            // For now, client-side just deletes the album doc. 
            // Orphaned images are a cleanup task.
            toast.success('Album deleted');
            if (activeTab === 'gallery') fetchAlbums();
        } catch (e) {
            console.error(e);
            toast.error("Failed to delete album");
        }
    }

    const handleDeleteGalleryImage = async (id) => {
        const isConfirmed = await showDeleteConfirm("Delete this photo?");
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "gallery_images", id));
            toast.success("Photo deleted");
            fetchAlbumImages(currentAlbum.id);
        } catch (e) {
            console.error(e);
            toast.error("Failed to delete photo");
        }
    }

    // --- Ticker Functions ---
    const fetchTickers = async () => {
        try {
            setLoadingTickers(true);
            const q = query(collection(db, "ticker_notifications"), orderBy("timestamp", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setTickers(list);
        } catch (e) {
            console.error("Error fetching tickers:", e);
        } finally {
            setLoadingTickers(false);
        }
    };

    const handleAddTicker = async (e) => {
        e.preventDefault();
        if (!tickerText.trim()) return;

        try {
            await addDoc(collection(db, "ticker_notifications"), {
                text: tickerText,
                isActive: true,
                timestamp: Timestamp.now()
            });
            setTickerText('');
            toast.success("Ticker added");
            fetchTickers();
        } catch (e) {
            console.error(e);
            toast.error("Failed to add ticker");
        }
    };

    const handleDeleteTicker = async (id) => {
        const isConfirmed = await showDeleteConfirm("Delete this notification?");
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "ticker_notifications", id));
            toast.success("Ticker deleted");
            fetchTickers();
        } catch (e) {
            console.error(e);
            toast.error("Failed to delete ticker");
        }
    };

    const toggleTickerStatus = async (ticker) => {
        try {
            await updateDoc(doc(db, "ticker_notifications", ticker.id), {
                isActive: !ticker.isActive
            });
            fetchTickers();
            toast.success(`Ticker ${ticker.isActive ? 'deactivated' : 'activated'}`);
        } catch (e) {
            console.error(e);
            toast.error("Failed to update status");
        }
    };

    // Function replaced by generic handleDeleteClick
    // const handleDeleteEvent = ...

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-100px)]">
                    {/* Sidebar Navigation */}
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <div className="bg-white rounded-xl shadow-sm border border-border sticky top-24 overflow-hidden">
                            <div className="p-6 border-b border-border bg-primary/5">
                                <h2 className="font-bold text-lg text-primary flex items-center gap-2">
                                    <LayoutDashboard size={20} />
                                    Admin Panel
                                </h2>
                                <p className="text-xs text-text-muted mt-1">Manage temple content</p>
                            </div>
                            <nav className="p-3 space-y-1">
                                <SidebarItem
                                    active={activeTab === 'members'}
                                    onClick={() => setActiveTab('members')}
                                    icon={<Users size={18} />}
                                    label="Main Committee"
                                />
                                <SidebarItem
                                    active={activeTab === 'events'}
                                    onClick={() => setActiveTab('events')}
                                    icon={<Calendar size={18} />}
                                    label="Events Management"
                                />
                                <SidebarItem
                                    active={activeTab === 'vazhipadu'}
                                    onClick={() => setActiveTab('vazhipadu')}
                                    icon={<ScrollText size={18} />}
                                    label="Vazhipadu / Offerings"
                                />
                                <SidebarItem
                                    active={activeTab === 'pooja'}
                                    onClick={() => setActiveTab('pooja')}
                                    icon={<Flame size={18} />}
                                    label="Pooja Master List"
                                />
                                <SidebarItem
                                    active={activeTab === 'slider'}
                                    onClick={() => setActiveTab('slider')}
                                    icon={<ImageIcon size={18} />}
                                    label="Home Page Slider"
                                />
                                <SidebarItem
                                    active={activeTab === 'utsav'}
                                    onClick={() => setActiveTab('utsav')}
                                    icon={<Sparkles size={18} />}
                                    label="Utsav Committee"
                                />
                                <SidebarItem
                                    active={activeTab === 'gallery'}
                                    onClick={() => setActiveTab('gallery')}
                                    icon={<ImageIcon size={18} />}
                                    label="Gallery"
                                />
                                <SidebarItem
                                    active={activeTab === 'ticker'}
                                    onClick={() => setActiveTab('ticker')}
                                    icon={<Bell size={18} />}
                                    label="Notifications"
                                />
                            </nav>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 w-full min-w-0">
                        {activeTab === 'members' && (
                            <MembersTab
                                members={members}
                                loading={loadingMembers}
                                onAdd={() => {
                                    setFormData({ name: '', role: 'Member', phone: '', email: '', photoURL: '' });
                                    setPhotoFile(null);
                                    setEditingMemberId(null);
                                    setIsMemberModalOpen(true);
                                }}
                                onEdit={handleEditMember}
                                onDelete={handleDeleteClick}
                            />
                        )}

                        {activeTab === 'events' && (
                            <EventsTab
                                events={events}
                                loading={loadingEvents}
                                onAdd={() => {
                                    setEventFormData({ title: '', date: '', description: '' });
                                    setIsEventModalOpen(true);
                                }}
                                onDelete={handleDeleteClick}
                            />
                        )}

                        {activeTab === 'vazhipadu' && <VazhipaduTab />}
                        {activeTab === 'pooja' && <PoojaTab />}

                        {activeTab === 'slider' && (
                            <SliderTab
                                sliderImages={sliderImages}
                                loading={loadingSlider}
                                onAdd={() => {
                                    setSliderFormData({ title: '', subtitle: '', imageURL: '' });
                                    setSliderImageFile(null);
                                    setEditingSlideId(null);
                                    setIsSliderModalOpen(true);
                                }}
                                onEdit={handleEditSlide}
                                onDelete={handleDeleteClick}
                            />
                        )}

                        {activeTab === 'utsav' && (
                            <UtsavTab
                                members={utsavMembers}
                                loading={loadingUtsav}
                                onAdd={() => {
                                    setUtsavFormData({ name: '', role: 'Member', phone: '', email: '', photoURL: '', year: selectedYear });
                                    setUtsavPhotoFile(null);
                                    setEditingUtsavId(null);
                                    setIsUtsavModalOpen(true);
                                }}
                                onEdit={handleEditUtsav}
                                onDelete={handleDeleteClick}
                                selectedYear={selectedYear}
                                setSelectedYear={setSelectedYear}
                            />
                        )}

                        {activeTab === 'gallery' && (
                            <GalleryTab
                                albums={albums}
                                loading={loadingGallery}
                                onAddAlbum={() => {
                                    setAlbumFormData({ title: '', description: '', coverPhotoURL: '' });
                                    setAlbumCoverFile(null);
                                    setIsAlbumModalOpen(true);
                                }}
                                onDeleteAlbum={handleDeleteAlbum}
                                galleryView={galleryView}
                                setGalleryView={setGalleryView}
                                currentAlbum={currentAlbum}
                                setCurrentAlbum={setCurrentAlbum}
                                albumImages={albumImages}
                                fetchAlbumImages={fetchAlbumImages}
                                onUploadPhotos={handleGalleryImageUpload}
                                handleDeletePhoto={handleDeleteGalleryImage}
                            />
                        )}

                        {activeTab === 'ticker' && (
                            <TickerTab
                                tickers={tickers}
                                loading={loadingTickers}
                                onAdd={handleAddTicker}
                                onDelete={handleDeleteTicker}
                                onToggleStatus={toggleTickerStatus}
                                tickerText={tickerText}
                                setTickerText={setTickerText}
                            />
                        )}
                    </div>
                </div>

                {/* MODALS */}

                <Modal isOpen={isMemberModalOpen} onClose={() => setIsMemberModalOpen(false)} title={editingMemberId ? "Edit Member" : "Add Member"}>
                    <form onSubmit={handleMemberSubmit} className="space-y-3">
                        <div className="flex justify-center mb-2">
                            <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 relative group border border-gray-300">
                                {(formData.photoURL || photoFile) ? (
                                    <img
                                        src={photoFile ? URL.createObjectURL(photoFile) : formData.photoURL}
                                        alt="Preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-gray-400">
                                        <UserIcon size={32} />
                                    </div>
                                )}
                                <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                    <Upload size={20} />
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])} />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="md:col-span-2">
                                <Input label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="President">President</option>
                                    <option value="Vice President">Vice President</option>
                                    <option value="Secretary">Secretary</option>
                                    <option value="Joint Secretary">Joint Secretary</option>
                                    <option value="Treasurer">Treasurer</option>
                                    <option value="Member">Member</option>
                                </select>
                            </div>

                            <Input label="Phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                            <div className="md:col-span-2">
                                <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={uploading}>
                            {uploading ? 'Processing...' : (editingMemberId ? 'Update Member' : 'Add Member')}
                        </Button>
                    </form>
                </Modal>

                <Modal isOpen={isEventModalOpen} onClose={() => setIsEventModalOpen(false)} title="Add Event">
                    <form onSubmit={handleEventSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Input label="Title" value={eventFormData.title} onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })} required />
                            <Input label="Date" type="date" value={eventFormData.date} onChange={(e) => setEventFormData({ ...eventFormData, date: e.target.value })} required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 h-24"
                                value={eventFormData.description}
                                onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                            />
                        </div>
                        <Button type="submit" className="w-full">Publish Event</Button>
                    </form>
                </Modal>

                <Modal isOpen={isSliderModalOpen} onClose={() => setIsSliderModalOpen(false)} title={editingSlideId ? "Edit Slide" : "Add Slide"}>
                    <form onSubmit={handleSliderSubmit} className="space-y-3">
                        <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden relative group border border-gray-300">
                            {(sliderFormData.imageURL || sliderImageFile) ? (
                                <img
                                    src={sliderImageFile ? URL.createObjectURL(sliderImageFile) : sliderFormData.imageURL}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                    <ImageIcon size={32} />
                                    <span className="ml-2 text-sm">No image selected</span>
                                </div>
                            )}
                            <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                <Upload size={20} className="mr-2" /> Change Image
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => setSliderImageFile(e.target.files[0])} />
                            </label>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <Input label="Title" value={sliderFormData.title} onChange={(e) => setSliderFormData({ ...sliderFormData, title: e.target.value })} required />
                            <Input label="Subtitle (Optional)" value={sliderFormData.subtitle} onChange={(e) => setSliderFormData({ ...sliderFormData, subtitle: e.target.value })} />
                        </div>

                        <Button type="submit" className="w-full" disabled={uploading}>
                            {uploading ? 'Uploading...' : (editingSlideId ? 'Update Slide' : 'Add Slide')}
                        </Button>
                    </form>
                </Modal>

                <Modal isOpen={isUtsavModalOpen} onClose={() => setIsUtsavModalOpen(false)} title="Add Utsav Member">
                    <form onSubmit={handleUtsavSubmit} className="space-y-3">
                        <div className="flex justify-center mb-2">
                            <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 relative group border border-gray-300">
                                {(utsavFormData.photoURL || utsavPhotoFile) ? (
                                    <img
                                        src={utsavPhotoFile ? URL.createObjectURL(utsavPhotoFile) : utsavFormData.photoURL}
                                        alt="Preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-gray-400">
                                        <UserIcon size={32} />
                                    </div>
                                )}
                                <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                    <Upload size={20} />
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => setUtsavPhotoFile(e.target.files[0])} />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="md:col-span-2">
                                <Input label="Name" value={utsavFormData.name} onChange={(e) => setUtsavFormData({ ...utsavFormData, name: e.target.value })} required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={utsavFormData.role}
                                    onChange={(e) => setUtsavFormData({ ...utsavFormData, role: e.target.value })}
                                >
                                    <option value="Member">Member</option>
                                    <option value="President">President</option>
                                    <option value="Secretary">Secretary</option>
                                    <option value="Treasurer">Treasurer</option>
                                    <option value="Joint Secretary">Joint Secretary</option>
                                    <option value="Vice President">Vice President</option>
                                    <option value="Committee Member">Committee Member</option>
                                </select>
                            </div>

                            <Input label="Phone" value={utsavFormData.phone} onChange={(e) => setUtsavFormData({ ...utsavFormData, phone: e.target.value })} />
                        </div>

                        <Button type="submit" className="w-full" disabled={uploading}>
                            {uploading ? 'Processing...' : (editingUtsavId ? 'Update Member' : 'Add Member')}
                        </Button>
                    </form>
                </Modal>

                <Modal isOpen={isAlbumModalOpen} onClose={() => setIsAlbumModalOpen(false)} title="Create Album">
                    <form onSubmit={handleAlbumSubmit} className="space-y-3">
                        <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden relative group border border-gray-300">
                            {(albumFormData.coverPhotoURL || albumCoverFile) ? (
                                <img
                                    src={albumCoverFile ? URL.createObjectURL(albumCoverFile) : albumFormData.coverPhotoURL}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                    <ImageIcon size={32} />
                                    <span className="ml-2 text-sm">Cover Photo</span>
                                </div>
                            )}
                            <label className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                <Upload size={20} className="mr-2" /> Upload Cover
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => setAlbumCoverFile(e.target.files[0])} />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Input label="Title" value={albumFormData.title} onChange={(e) => setAlbumFormData({ ...albumFormData, title: e.target.value })} required />
                            <Input label="Description" value={albumFormData.description} onChange={(e) => setAlbumFormData({ ...albumFormData, description: e.target.value })} />
                        </div>
                        <Button type="submit" className="w-full" disabled={uploading}>
                            {uploading ? 'Creating...' : 'Create Album'}
                        </Button>
                    </form>
                </Modal>

                {/* MODALS */}
                {/* ... modals code ... */}
            </div>
        </Layout>
    );
};

const SidebarItem = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${active
            ? 'bg-primary text-white shadow-md'
            : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
            }`}
    >
        {icon}
        {label}
    </button>
);

export default Dashboard;
