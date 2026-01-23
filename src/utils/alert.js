import Swal from 'sweetalert2';

export const showDeleteConfirm = async (title = 'Are you sure?', text = "This action cannot be undone.", confirmButtonText = 'Yes, delete it') => {
    const result = await Swal.fire({
        title: title,
        text: text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: confirmButtonText,
        width: '32em',
        padding: '1.5em',
        customClass: {
            popup: 'rounded-xl shadow-xl border border-gray-100',
            title: 'text-lg font-bold text-gray-800',
            content: 'text-sm text-gray-500',
            actions: 'gap-3',
            confirmButton: 'px-4 py-2 rounded-lg text-sm font-medium shadow-none',
            cancelButton: 'px-4 py-2 rounded-lg text-sm font-medium shadow-none'
        },
        buttonsStyling: true,
        reverseButtons: true
    });
    return result.isConfirmed;
};
