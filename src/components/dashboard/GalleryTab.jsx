import React from 'react';
import Button from '../ui/Button';
import { Plus, Trash2, Image as ImageIcon, Upload, Eye } from 'lucide-react';

const GalleryTab = ({
    albums,
    loading,
    onAddAlbum,
    onDeleteAlbum,
    galleryView,
    setGalleryView,
    currentAlbum,
    setCurrentAlbum,
    albumImages,
    fetchAlbumImages,
    onUploadPhotos,
    handleDeletePhoto
}) => {

    // View: List of Albums
    if (galleryView === 'list') {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-border">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Gallery Albums</h2>
                        <p className="text-text-muted mt-1">Manage photo albums and events coverage</p>
                    </div>
                    <Button onClick={onAddAlbum} className="shadow-lg hover:shadow-xl transition-shadow">
                        <Plus size={18} className="mr-2" /> Create Album
                    </Button>
                </div>

                {loading && !albums.length ? (
                    <div className="p-12 text-center text-gray-500">Loading albums...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {albums.map(album => (
                            <div key={album.id} className="group bg-white rounded-xl shadow-sm border border-border overflow-hidden hover:shadow-md transition-all hover:border-primary/30">
                                <div className="h-48 bg-gray-100 relative overflow-hidden">
                                    {album.coverPhotoURL ? (
                                        <img src={album.coverPhotoURL} alt={album.title} className="h-full w-full object-cover transition-transform group-hover:scale-110 duration-500" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-gray-400">
                                            <ImageIcon size={40} />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                        <button
                                            onClick={() => {
                                                setCurrentAlbum(album);
                                                fetchAlbumImages(album.id);
                                                setGalleryView('detail');
                                            }}
                                            className="bg-white text-primary p-2 rounded-full hover:bg-primary hover:text-white transition-colors"
                                            title="View Photos"
                                        >
                                            <Eye size={20} />
                                        </button>
                                        <button
                                            onClick={() => onDeleteAlbum(album.id, album.title)}
                                            className="bg-white text-red-600 p-2 rounded-full hover:bg-red-600 hover:text-white transition-colors"
                                            title="Delete Album"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">{album.title}</h3>
                                    <p className="text-sm text-text-muted line-clamp-2 mt-1">{album.description || "No description"}</p>
                                    <div className="mt-3 text-xs text-gray-400 font-medium uppercase tracking-wider">
                                        {/* Could show photo count here if available */}
                                        View Album
                                    </div>
                                </div>
                            </div>
                        ))}
                        {albums.length === 0 && (
                            <div className="col-span-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
                                <p className="text-gray-500 italic">No albums found.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    // View: Album Details
    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
                <div className="flex items-center gap-4 mb-4">
                    <button
                        onClick={() => setGalleryView('list')}
                        className="text-gray-500 hover:text-primary transition-colors flex items-center gap-1 text-sm font-medium"
                    >
                        ← Back to Albums
                    </button>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">{currentAlbum?.title}</h2>
                        <p className="text-text-muted mt-1">{currentAlbum?.description}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-light transition-colors flex items-center gap-2 shadow-md">
                            <Upload size={18} />
                            Upload Photos
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={onUploadPhotos}
                                className="hidden"
                            />
                        </label>
                    </div>
                </div>
            </div>

            {/* Photos Grid */}
            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading photos...</div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {albumImages.map(img => (
                        <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden group bg-gray-100 hover:shadow-lg transition-all border border-transparent hover:border-primary/50">
                            <img src={img.url} alt="Gallery" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                    onClick={() => handleDeletePhoto(img.id)}
                                    className="bg-white/90 text-red-600 p-2 rounded-full hover:bg-red-600 hover:text-white transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {albumImages.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-400 italic">
                            No photos in this album yet. Upload some!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GalleryTab;
