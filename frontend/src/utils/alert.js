import Swal from 'sweetalert2';

export const showSuccess = (title, text = '') => {
  return Swal.fire({
    icon: 'success',
    title,
    text,
    background: '#1e293b',
    color: '#f8fafc',
    confirmButtonColor: '#6366f1',
    timer: 1800,
    showConfirmButton: false
  });
};

export const showError = (title, text = '') => {
  return Swal.fire({
    icon: 'error',
    title,
    text,
    background: '#1e293b',
    color: '#f8fafc',
    confirmButtonColor: '#6366f1'
  });
};

export const showToast = (title, icon = 'success') => {
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    background: '#1e293b',
    color: '#f8fafc',
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true
  });
};