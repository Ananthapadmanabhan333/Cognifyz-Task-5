/**
 * notifications.js
 * Utility to display Bootstrap Toasts for success/error messages.
 */

const ToastService = {
    show: (message, type = 'success') => {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;

        // Generate a unique ID for the toast
        const toastId = 'toast-' + Date.now();
        
        // Define colors based on type
        let bgClass = 'bg-success';
        let iconClass = 'bi-check-circle-fill';
        if (type === 'error') {
            bgClass = 'bg-danger';
            iconClass = 'bi-exclamation-triangle-fill';
        } else if (type === 'info') {
            bgClass = 'bg-info';
            iconClass = 'bi-info-circle-fill';
        }

        // Toast HTML
        const toastHTML = `
            <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body d-flex align-items-center">
                        <i class="bi ${iconClass} me-2 fs-5"></i>
                        <span>${message}</span>
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        // Append to container
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);

        // Initialize and show toast
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
        toast.show();

        // Remove from DOM after it hides
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
};
