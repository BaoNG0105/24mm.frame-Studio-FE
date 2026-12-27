import Swal from 'sweetalert2/dist/sweetalert2.js';
import 'sweetalert2/dist/sweetalert2.css';
import { useThemeStore } from '@/stores/themeStore';

export function showAlert(options) {
  return Swal.fire({
    theme: useThemeStore.getState().theme,
    confirmButtonColor: '#c23b0b',
    heightAuto: false,
    ...options,
  });
}

export function showToast(icon, message) {
  return showAlert({
    toast: true,
    position: 'top-end',
    icon,
    titleText: message,
    showConfirmButton: false,
    timer: 4500,
    timerProgressBar: true,
  });
}
