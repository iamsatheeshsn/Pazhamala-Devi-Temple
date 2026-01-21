import Swal from 'sweetalert2';

export const showDeleteConfirm = async (title = 'Are you sure?', text = "You won't be able to revert this!", confirmButtonText = 'Yes, delete it!') => {
    const result = await Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText
    });
    return result.isConfirmed;
};
