document.addEventListener('DOMContentLoaded', () => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(registration => {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                })
                .catch(err => {
                    console.log('ServiceWorker registration failed: ', err);
                });
        });
    }
    // DOM Elements
    // DOM Elements
    const loginScreen = document.getElementById('login-screen');
    const dashboardScreen = document.getElementById('dashboard-screen');
    const casesSection = document.getElementById('cases-section');
    const campaignsSection = document.getElementById('campaigns-section');
    const studentsSection = document.getElementById('students-section');

    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');

    const employeeForm = document.getElementById('employeeForm');
    const employeeTableBody = document.getElementById('employeeTableBody');
    const searchInput = document.getElementById('searchInput');

    // Check Login
    // Use sessionStorage so closing the tab/browser logs the user out
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        showDashboard();
    } else {
        loginScreen.style.display = 'flex';
        hideAllSections();
    }

    // Login Handler
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        // Simple hardcoded auth
        if (user === 'admin' && pass === '123fb123') {
            sessionStorage.setItem('isLoggedIn', 'true');
            showDashboard();
        } else {
            loginError.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
        }
    });

    // Helper to hide all main sections
    function hideAllSections() {
        if (dashboardScreen) dashboardScreen.style.display = 'none';
        if (casesSection) casesSection.style.display = 'none';
        if (campaignsSection) campaignsSection.style.display = 'none';
        if (studentsSection) studentsSection.style.display = 'none';
    }

    function showDashboard() {
        loginScreen.style.display = 'none';
        hideAllSections();
        dashboardScreen.style.display = 'block';
    }

    // Navigation Functions
    window.navigateTo = function (section) {
        hideAllSections();
        switch (section) {
            case 'cases':
                casesSection.style.display = 'block';
                break;
            case 'campaigns':
                campaignsSection.style.display = 'block';
                break;
            case 'students':
                studentsSection.style.display = 'block';
                break;
            default:
                showDashboard();
        }
    };

    window.returnToDashboard = function () {
        showDashboard();
    };

    // State
    let employees = JSON.parse(localStorage.getItem('employees')) || [];

    // Initialize
    renderTable();

    // Event Listeners
    employeeForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearch);

    // Logout Helper (Optional, can be added to UI)
    window.logout = function () {
        sessionStorage.removeItem('isLoggedIn');
        window.location.reload();
    };

    // Form Submission Handler
    function handleFormSubmit(e) {
        e.preventDefault();

        const processForm = (base64Image) => {
            // Get values
            const newEmployee = {
                id: Date.now(),
                fullName: document.getElementById('fullName').value.trim(),
                country: document.getElementById('country').value.trim(),
                recordingTime: document.getElementById('recordingTime').value,
                registrationDate: document.getElementById('registrationDate').value,
                caseType: document.getElementById('caseType').value.trim(),
                muslamName: document.getElementById('muslamName').value.trim(),
                receivingEntity: document.getElementById('receivingEntity').value.trim(),
                discoveryLocation: document.getElementById('discoveryLocation').value.trim(),
                image: base64Image || '',
                date: new Date().toLocaleDateString('ar-IQ') // System date for record keeping
            };

            // Validate
            if (!newEmployee.fullName || !newEmployee.country || !newEmployee.caseType || !newEmployee.muslamName || !newEmployee.recordingTime || !newEmployee.registrationDate) {
                alert('يرجى ملء جميع الحقول المطلوبة');
                return;
            }

            // Add to state
            employees.push(newEmployee);

            // Save to LocalStorage
            saveData();

            // Update UI
            renderTable();
            employeeForm.reset();

            // Optional: Show success feedback
            alert('تم تسجيل الموظف بنجاح');
        };

        const imageInput = document.getElementById('image');
        if (imageInput.files && imageInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function (e) {
                processForm(e.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
        } else {
            processForm(null);
        }
    }

    // Render Table
    function renderTable(data = employees) {
        employeeTableBody.innerHTML = '';

        if (data.length === 0) {
            employeeTableBody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="9">لا توجد بيانات مسجلة حالياً</td>
                </tr>
            `;
            return;
        }

        data.forEach((employee, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><strong>${employee.fullName}</strong></td>
                <td>${employee.caseType}</td>
                <td>${employee.muslamName}</td>
                <td>${employee.receivingEntity}</td>
                <td>${employee.discoveryLocation}</td>
                <td>${employee.country}</td>
                <td>${employee.recordingTime}</td>
                <td>${employee.registrationDate}</td>
                <td>
                    <button class="btn btn-info btn-sm" onclick="viewDetails(${employee.id})">
                        <i class="fa-solid fa-search"></i>
                    </button>
                    <!-- Deleted functionality removed as requested, keeping only View -->
                </td>
            `;
            employeeTableBody.appendChild(row);
        });
    }

    // Modal Elements
    const modal = document.getElementById('detailsModal');
    const modalBody = document.getElementById('modalBody');
    const span = document.getElementsByClassName("close-modal")[0];

    // View Details Function
    window.viewDetails = function (id) {
        const employee = employees.find(emp => emp.id === id);
        if (!employee) return;

        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                ${employee.image ? `<img src="${employee.image}" class="modal-image" alt="Evidence">` : '<div style="padding: 20px; background: #eee; border-radius: 8px;">لا توجد صورة</div>'}
            </div>
            <div class="detail-row">
                <span class="detail-label">الاسم الكامل:</span>
                <span class="detail-value">${employee.fullName}</span>
            </div>
             <div class="detail-row">
                <span class="detail-label">الدولة:</span>
                <span class="detail-value">${employee.country}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">نوع الحالة:</span>
                <span class="detail-value">${employee.caseType}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">مكان العثور:</span>
                <span class="detail-value">${employee.discoveryLocation}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">اسم المسلم:</span>
                <span class="detail-value">${employee.muslamName}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">الجهة المستلمة:</span>
                <span class="detail-value">${employee.receivingEntity}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">وقت التسجيل:</span>
                <span class="detail-value">${employee.recordingTime}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">تاريخ التسجيل:</span>
                <span class="detail-value">${employee.registrationDate}</span>
            </div>
        `;

        modal.style.display = "block";
    }

    // Close Modal
    span.onclick = function () {
        modal.style.display = "none";
    }

    window.onclick = function (event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }

    // Search functionality...
    function handleSearch(e) {
        const term = e.target.value.toLowerCase();
        const filtered = employees.filter(emp =>
            emp.fullName.toLowerCase().includes(term) ||
            emp.receivingEntity.toLowerCase().includes(term) ||
            emp.discoveryLocation.toLowerCase().includes(term)
        );
        renderTable(filtered);
    }

    // Save to LocalStorage
    function saveData() {
        localStorage.setItem('employees', JSON.stringify(employees));
    }

    // --- Export Functions ---

    // Print Function
    window.printTable = function () {
        window.print();
    };

    // Detailed PDF Export Function
    window.generateDetailedPDF = function () {
        if (employees.length === 0) {
            alert('لا توجد حالات لتصديرها');
            return;
        }

        // Create a temporary container for the PDF content
        const container = document.createElement('div');
        container.style.width = '100%';
        container.style.direction = 'rtl';
        container.style.fontFamily = 'Cairo, sans-serif';

        employees.forEach((employee) => {
            // Create a page for each case
            const page = document.createElement('div');
            page.style.padding = '20px';
            page.style.border = '1px solid #ddd';
            page.style.marginBottom = '20px';
            page.style.breakAfter = 'always'; // Force page break after each case
            page.style.pageBreakAfter = 'always';
            page.className = 'html2pdf__page-break';

            // Header
            const header = `
                <div style="text-align: center; border-bottom: 2px solid #0f4c75; padding-bottom: 10px; margin-bottom: 20px;">
                    <h2 style="color: #0f4c75; margin: 0;">تفاصيل الحالة</h2>
                    <h4 style="color: #666; margin: 5px 0;">رقم السجل: ${employee.id}</h4>
                </div>
            `;

            // Image
            let imageHtml = '';
            if (employee.image) {
                imageHtml = `
                    <div style="text-align: center; margin-bottom: 20px;">
                        <img src="${employee.image}" style="max-width: 300px; max-height: 300px; border-radius: 10px; border: 1px solid #ddd;" alt="Case Image">
                    </div>
                `;
            } else {
                imageHtml = `
                    <div style="text-align: center; margin-bottom: 20px; padding: 20px; background: #f9f9f9; border: 1px dashed #ccc;">
                        لا توجد صورة مرفقة
                    </div>
                `;
            }

            // Details Table
            const detailsHtml = `
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <tr style="background-color: #f2f2f2;"><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; width: 30%;">الاسم الكامل</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.fullName}</td></tr>
                    <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">نوع الحالة</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.caseType}</td></tr>
                    <tr style="background-color: #f2f2f2;"><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">اسم المسلم</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.muslamName}</td></tr>
                    <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">الجهة المستلمة</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.receivingEntity}</td></tr>
                    <tr style="background-color: #f2f2f2;"><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">مكان العثور</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.discoveryLocation}</td></tr>
                    <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">الدولة</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.country}</td></tr>
                    <tr style="background-color: #f2f2f2;"><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">تاريخ التسجيل</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.registrationDate}</td></tr>
                    <tr><td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">وقت التسجيل</td><td style="padding: 8px; border: 1px solid #ddd;">${employee.recordingTime}</td></tr>
                </table>
            `;

            page.innerHTML = header + imageHtml + detailsHtml;
            container.appendChild(page);
        });

        // Options for html2pdf
        const opt = {
            margin: [10, 10], // top-bottom, left-right
            filename: 'detailed-cases-report.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Generate PDF
        html2pdf().set(opt).from(container).save().then(() => {
            // Cleanup handled by GC
        });
    };

    // --- Secure Delete Functionality ---
    const deleteAuthModal = document.getElementById('deleteAuthModal');
    const deleteAuthForm = document.getElementById('deleteAuthForm');

    window.openDeleteModal = function () {
        if (employees.length === 0) {
            alert('لا توجد بيانات لحذفها');
            return;
        }
        deleteAuthModal.style.display = 'block';
    };

    window.closeDeleteModal = function () {
        deleteAuthModal.style.display = 'none';
        deleteAuthForm.reset();
    };

    // Handle Delete Auth Submission
    deleteAuthForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const user = document.getElementById('delUsername').value;
        const pass = document.getElementById('delPassword').value;

        // Verify Admin Credentials
        if (user === 'admin' && pass === '123fb123') {
            // Authorized: Perform Delete All
            employees = [];
            saveData();
            renderTable();
            closeDeleteModal();
            alert('تم حذف جميع السجلات بنجاح.');
        } else {
            alert('بيانات المسؤول غير صحيحة. تم رفض عملية الحذف.');
        }
    });

    // Close modal when clicking outside
    window.addEventListener('click', function (event) {
        if (event.target == deleteAuthModal) {
            closeDeleteModal();
        }
    });

    // --- Backup & Restore Functionality removed as requested ---

    // --- Campaigns Logic ---
    const campaignForm = document.getElementById('campaignForm');
    const campaignsTableBody = document.getElementById('campaignsTableBody');
    let campaigns = JSON.parse(localStorage.getItem('campaigns')) || [];

    // Initialize Campaigns Table
    renderCampaignsTable();

    // Campaign Form Listener
    if (campaignForm) {
        campaignForm.addEventListener('submit', handleCampaignSubmit);
    }

    function handleCampaignSubmit(e) {
        e.preventDefault();

        const processForm = (passportImages) => {
            const newCampaign = {
                id: Date.now(),
                name: document.getElementById('campaignName').value.trim(),
                owner: document.getElementById('campaignOwner').value.trim(),
                country: document.getElementById('campaignCountry').value.trim(),
                address: document.getElementById('campaignAddress').value.trim(),
                phone: document.getElementById('campaignPhone').value.trim(),
                count: document.getElementById('campaignCount').value.trim(),
                organizer: document.getElementById('campaignOrganizer').value.trim(),
                day: document.getElementById('campaignDay').value,
                entryTime: document.getElementById('entryTime').value,
                exitTime: document.getElementById('exitTime').value,
                regDateGregorian: document.getElementById('regDateGregorian').value,
                regDateHijri: document.getElementById('regDateHijri').value.trim(),
                passportImages: passportImages || []
            };

            // Basic Validation
            if (!newCampaign.name || !newCampaign.owner || !newCampaign.count || !newCampaign.day) {
                alert('يرجى ملء الحقول الأساسية (اسم الحملة، صاحب الحملة، العدد، اليوم)');
                return;
            }

            campaigns.push(newCampaign);
            saveCampaignsData();
            renderCampaignsTable();
            campaignForm.reset();
            alert('تم تسجيل الحملة بنجاح');
        };

        const imageInput = document.getElementById('passportImages');
        if (imageInput.files && imageInput.files.length > 0) {
            const filePromises = Array.from(imageInput.files).map(file => {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(filePromises).then(images => {
                processForm(images);
            });
        } else {
            processForm([]);
        }
    }

    function formatTime12Hour(timeString) {
        if (!timeString) return '';
        const [hours, minutes] = timeString.split(':');
        let h = parseInt(hours, 10);
        const m = minutes;
        const ampm = h >= 12 ? 'م' : 'ص';
        h = h % 12;
        h = h ? h : 12; // the hour '0' should be '12'
        return `${h}:${m} ${ampm}`;
    }

    function renderCampaignsTable() {
        if (!campaignsTableBody) return;
        campaignsTableBody.innerHTML = '';

        if (campaigns.length === 0) {
            campaignsTableBody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="10">لا توجد حملات مسجلة حالياً</td>
                </tr>
            `;
            return;
        }

        campaigns.forEach((campaign, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><strong>${campaign.name}</strong></td>
                <td>${campaign.organizer}</td>
                <td>${campaign.count}</td>
                <td>${campaign.country}</td>
                <td>${campaign.phone}</td>
                <td>${campaign.day}</td>
                <td>${formatTime12Hour(campaign.entryTime)}</td>
                <td>${formatTime12Hour(campaign.exitTime)}</td>
                <td>
                    <button class="btn btn-info btn-sm" onclick="viewCampaignDetails(${campaign.id})" title="عرض التفاصيل">
                        <i class="fa-solid fa-search"></i>
                    </button>
                    <button class="btn btn-success btn-sm" onclick="exportCampaignToWord(${campaign.id})" title="طباعة كتاب رسمي">
                        <i class="fa-solid fa-file-word"></i>
                    </button>
                </td>
            `;
            campaignsTableBody.appendChild(row);
        });
    }

    function saveCampaignsData() {
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }

    // --- Campaign Details Modal ---
    const campaignModal = document.getElementById('campaignDetailsModal');
    const campaignModalBody = document.getElementById('campaignModalBody');

    window.viewCampaignDetails = function (id) {
        const campaign = campaigns.find(c => c.id === id);
        if (!campaign) return;

        let imagesHtml = '';
        if (campaign.passportImages && campaign.passportImages.length > 0) {
            imagesHtml = `
                <div style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 15px;">
                    <h4 style="color: var(--primary-color); margin-bottom: 15px;">صور الجوازات ({${campaign.passportImages.length}})</h4>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
                        ${campaign.passportImages.map(img => `<img src="${img}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; cursor: pointer;" onclick="window.open(this.src)">`).join('')}
                    </div>
                </div>
            `;
        }

        campaignModalBody.innerHTML = `
            <div class="detail-row">
                <span class="detail-label">اسم الحملة:</span>
                <span class="detail-value">${campaign.name}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">صاحب الحملة:</span>
                <span class="detail-value">${campaign.owner}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">اسم المنظم:</span>
                <span class="detail-value">${campaign.organizer}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">اليوم:</span>
                <span class="detail-value">${campaign.day || '-'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">الدولة:</span>
                <span class="detail-value">${campaign.country}</span>
            </div>
             <div class="detail-row">
                <span class="detail-label">عنوان السكن:</span>
                <span class="detail-value">${campaign.address}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">رقم الهاتف:</span>
                <span class="detail-value">${campaign.phone}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">عدد الحملة:</span>
                <span class="detail-value">${campaign.count}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">وقت الدخول:</span>
                <span class="detail-value">${formatTime12Hour(campaign.entryTime)}</span>
            </div>
             <div class="detail-row">
                <span class="detail-label">وقت الخروج:</span>
                <span class="detail-value">${formatTime12Hour(campaign.exitTime)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">تاريخ التسجيل (م):</span>
                <span class="detail-value">${campaign.regDateGregorian}</span>
            </div>
             <div class="detail-row">
                <span class="detail-label">تاريخ التسجيل (هـ):</span>
                <span class="detail-value">${campaign.regDateHijri}</span>
            </div>
            ${imagesHtml}
        `;

        if (campaignModal) campaignModal.style.display = 'block';
    };

    window.closeCampaignModal = function () {
        if (campaignModal) campaignModal.style.display = 'none';
    };

    // Export to Word Function
    window.exportCampaignToWord = function (id) {
        const campaign = campaigns.find(c => c.id === id);
        if (!campaign) return;

        // Construct HTML content for Word
        const content = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset="utf-8">
                <title>كتاب رسمي</title>
                <style>
                    body { font-family: 'Times New Roman', serif; direction: rtl; text-align: right; margin: 20px; }
                    .header-table { width: 100%; border: none; margin-bottom: 30px; }
                    .header-table td { vertical-align: top; border: none; padding: 5px; }
                    .header-right { text-align: right; width: 30%; font-size: 14pt; font-weight: bold; }
                    .header-center { text-align: center; width: 40%; }
                    .header-left { text-align: left; width: 30%; font-size: 14pt; font-weight: bold; }
                    
                    .basmalah { font-size: 24pt; font-weight: bold; font-family: 'Traditional Arabic', serif; margin-bottom: 20px; }
                    .shrine-title { font-size: 16pt; font-weight: bold; line-height: 1.5; }
                    
                    .body-content { font-size: 18pt; line-height: 2; text-align: justify; margin-top: 40px; margin-bottom: 60px; }
                    
                    .footer-table { width: 100%; border: none; margin-top: 50px; }
                    .footer-table td { text-align: center; font-size: 16pt; font-weight: bold; border: none; }
                </style>
            </head>
            <body>
                <table class="header-table">
                    <tr>
                        <td class="header-right">
                            <div class="shrine-title">
                                الامانة العامة للعتبة الحسينية<br>
                                قسم حفظ النظام<br>
                                شعبة الحائر الحسيني الشريف
                            </div>
                        </td>
                        <td class="header-center">
                            <div class="basmalah">بسم الله الرحمن الرحيم</div>
                        </td>
                        <td class="header-left">
                            التاريخ الهجري: ${campaign.regDateHijri || '................'}<br>
                            التاريخ الميلادي: ${campaign.regDateGregorian}
                        </td>
                    </tr>
                </table>

                <div class="body-content">
                    من جوار المرقد المقدس نطلب اذن للدخول الحملة (${campaign.name}) الذي يبلغ عددها (${campaign.count}) الذي تدخل في يوم (${campaign.day || '-'}) وبتاريخ (${campaign.regDateGregorian}) الذي تدخل من ساعة (${formatTime12Hour(campaign.entryTime)}) الى الساعة (${formatTime12Hour(campaign.exitTime)}).
                </div>

                <table class="footer-table">
                    <tr>
                        <td>اسم المنظم<br><br>${campaign.organizer}</td>
                        <td>اسم صاحب الحملة<br><br>${campaign.owner}</td>
                    </tr>
                </table>
            </body>
            </html>
        `;

        const blob = new Blob(['\ufeff', content], {
            type: 'application/msword'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Campaign_${campaign.name}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Print Campaigns Logic
    window.printCampaignsTable = function () {
        window.print();
    };

    // Close modal when clicking outside
    window.addEventListener('click', function (event) {
        if (event.target == campaignModal) {
            closeCampaignModal();
        }
    });

});
