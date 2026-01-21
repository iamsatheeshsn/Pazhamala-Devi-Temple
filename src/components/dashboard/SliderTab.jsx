import React from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { Edit2, Trash2, Plus, Image as ImageIcon } from 'lucide-react';

const SliderTab = ({ sliderImages, loading, onAdd, onEdit, onDelete }) => {
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-border">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Home Page Slider</h2>
                    <p className="text-text-muted mt-1">Manage banner images and captions</p>
                </div>
                <Button onClick={onAdd} className="shadow-lg hover:shadow-xl transition-shadow">
                    <Plus size={18} className="mr-2" /> Add Slide
                </Button>
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading slides...</div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {sliderImages.map(slide => (
                        <div key={slide.id} className="bg-white rounded-xl shadow-sm border border-border overflow-hidden flex flex-col md:flex-row h-auto md:h-48 group hover:shadow-md transition-shadow">
                            <div className="w-full md:w-72 bg-gray-100 flex-shrink-0 relative overflow-hidden">
                                {slide.imageURL ? (
                                    <img src={slide.imageURL} alt={slide.title} className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-700" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <ImageIcon size={32} />
                                    </div>
                                )}
                            </div>
                            <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-xl text-primary mb-1">{slide.title}</h3>
                                    <p className="text-text-muted text-sm line-clamp-2">{slide.subtitle || 'No subtitle provided'}</p>
                                </div>
                                <div className="flex justify-end gap-2 mt-4">
                                    <button
                                        onClick={() => onEdit(slide)}
                                        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-lg transition-colors border border-gray-200"
                                    >
                                        <Edit2 size={16} /> Edit
                                    </button>
                                    <button
                                        onClick={() => onDelete('slider', slide.id, slide.title)}
                                        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-lg transition-colors border border-red-100"
                                    >
                                        <Trash2 size={16} /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {sliderImages.length === 0 && (
                        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
                            <p className="text-gray-500 italic">No slides added yet. Click "Add Slide" to customize your homepage.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SliderTab;
