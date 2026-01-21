import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, isLoading }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="">
            <div className="flex flex-col items-center text-center p-2">
                <div className="bg-red-100 p-3 rounded-full mb-4 text-red-600">
                    <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{title}</h3>
                <p className="text-text-muted mb-6">{message}</p>

                <div className="flex gap-3 w-full justify-center">
                    <Button variant="outline" onClick={onClose} className="w-full">Cancel</Button>
                    <Button
                        onClick={onConfirm}
                        className="w-full bg-red-600 hover:bg-red-700 text-white border-none"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Deleting...' : 'Delete'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
