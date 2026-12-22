// ==========================================
// 1. 載入 Firebase 核心功能與資料庫
// ==========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, addDoc, serverTimestamp, getDocs, query, where, updateDoc, doc, deleteDoc, getDoc, setDoc, increment } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// ==========================================
// 2. 系統設定參數 (Firebase & Cloudinary)
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyBJBM8LOAPIOOZoJJ0Z5VCYIHu0GLOgaQ0",
    authDomain: "tutor-website-442eb.firebaseapp.com",
    projectId: "tutor-website-442eb",
    storageBucket: "tutor-website-442eb.firebasestorage.app",
    messagingSenderId: "612433420675",
    appId: "1:612433420675:web:e477021e6b7e104e7e16b6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/djyt6fh9g/auto/upload";
const CLOUDINARY_UPLOAD_PRESET = "zazj8sfj";
const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ6t2vxIxr_m29Wum0RgkCs_6iFAQu_n0sfY2npD7fCDuNv-ctppPtL1sE_6IWoOItzeAVK_03oU4IN/pub?gid=0&single=true&output=csv";



// ==========================================
// 3. 全域狀態變數與 HTML 元素抓取
// ==========================================
let isAdmin = false; 
let currentType = "";    
let currentSubject = ""; 
let selectedStudents = []; 
let adminSelectedStudent = ""; 
let currentLoggedInStudent = "";

// 登入與導航元素
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const topNav = document.getElementById('top-nav');
const menuBtn = document.getElementById('menu-btn');
const sidebar = document.getElementById('sidebar');
const loginPanel = document.getElementById('login-panel');

// 老師區元素
const adminPanel = document.getElementById('admin-panel');
const adminStudentList = document.getElementById('admin-student-list');
const confirmStudentsBtn = document.getElementById('confirm-students-btn');
const adminTaskPanel = document.getElementById('admin-task-panel');
const adminSelectedStudentTitle = document.getElementById('admin-selected-student-title');
const backToStudentsBtn = document.getElementById('back-to-students-btn');
const adminSubjectArea = document.getElementById('admin-subject-area');
const adminUploadArea = document.getElementById('admin-upload-area');
const adminUploadTitle = document.getElementById('admin-upload-title');
const adminModeSelect = document.getElementById('admin-mode-select');
const uploadPdfSection = document.getElementById('upload-pdf-section');
const uploadImgSection = document.getElementById('upload-img-section');
const handoutTitleInput = document.getElementById('handout-title');
const handoutFileInput = document.getElementById('handout-file');
const exerciseTitleInput = document.getElementById('exercise-title');
const exerciseFileInput = document.getElementById('exercise-file');
const exerciseHintInput = document.querySelector('#upload-img-section textarea');
const publishPdfBtn = document.querySelector('#upload-pdf-section .primary-btn');
const publishImgBtn = document.querySelector('#upload-img-section .primary-btn');
const adminHistoryArea = document.getElementById('admin-history-area');
const adminHistoryList = document.getElementById('admin-history-list');


// 學生區元素
const studentPanel = document.getElementById('student-panel');
const sectionTitle = document.getElementById('section-title');
const sectionDesc = document.getElementById('section-desc');
const subjectArea = document.getElementById('subject-area');
const modeArea = document.getElementById('mode-area');
const selectedSubjectLabel = document.getElementById('selected-subject-label');
const studentTaskList = document.getElementById('student-task-list');

// 🌟 閃字卡資料庫 (請先暫時用這個我幫你建的測試表，之後再換成你的)
const FLASHCARD_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSBbSC3RL_uwopraxUGv0dYmHsN2-rI60bd-jNujmrvmSeOyda9OlGg7mvoXc9HHKn2XAhSh7Lx42ki/pub?output=csv"; 

// 🌟 閃字卡專屬 DOM 元素
const studentFlashcardArea = document.getElementById('student-flashcard-area');
const flashcardSelectionArea = document.getElementById('flashcard-selection-area');
const flashcardDeckList = document.getElementById('flashcard-deck-list');
const flashcardTestArea = document.getElementById('flashcard-test-area');
const currentFlashcardTitle = document.getElementById('current-flashcard-title');
const flashcardProgress = document.getElementById('flashcard-progress');
const flashcardContainer = document.getElementById('flashcard-container');
const flashcardInner = document.getElementById('flashcard-inner');
const flashcardFrontText = document.getElementById('flashcard-front-text');
const flashcardBackText = document.getElementById('flashcard-back-text');
const adminFlashcardReportArea = document.getElementById('admin-flashcard-report-area');
const adminFlashcardSelect = document.getElementById('admin-flashcard-select');
const adminFlashcardReportContent = document.getElementById('admin-flashcard-report-content');

// 🌟 基本功道場專屬 DOM 元素
const studentBasicSkillsArea = document.getElementById('student-basic-skills-area');
const basicSkillsSelection = document.getElementById('basic-skills-selection');
const basicSkillsPracticeRoom = document.getElementById('basic-skills-practice-room');
const practiceTopicTitle = document.getElementById('practice-topic-title');
const practiceQuestionDisplay = document.getElementById('practice-question-display');
const practiceAnswerInput = document.getElementById('practice-answer-input');
const practiceSubmitBtn = document.getElementById('practice-submit-btn');
const practiceFeedbackArea = document.getElementById('practice-feedback-area');
const practiceFeedbackText = document.getElementById('practice-feedback-text');
const practiceNextBtn = document.getElementById('practice-next-btn');
const exitPracticeBtn = document.getElementById('exit-practice-btn');
const adminBasicSkillsReportArea = document.getElementById('admin-basic-skills-report-area');
const adminBasicSkillsDate = document.getElementById('admin-basic-skills-date');
const adminBasicSkillsReportContent = document.getElementById('admin-basic-skills-report-content');

let currentPracticeTopic = "";  // 紀錄目前修練的單元
let currentPracticeAnswer = ""; // 紀錄當下題目的正確答案
let currentPracticeChoiceAnswer = null; // 紀錄正確的圖形選項 key
let selectedPracticeChoice = null;      // 紀錄學生目前點選的圖形 key
let activePracticeInput = null; // 紀錄目前游標所在的填空框
let studentTodayTotal = 0;   // 學生今日總練習題數
let studentTodayCorrect = 0; // 學生今日總答對題數

// 🌟 閃字卡狀態紀錄變數
let allFlashcardDecks = {}; // 存放解析後的所有字卡組
let currentFlashcardDeck = []; // 目前正在測驗的這組字卡陣列
let currentFlashcardIndex = 0; // 目前翻到第幾張
let currentDeckTitle = ""; // 目前的字卡組標題
let flashcardTestResults = {}; // 學生的作答紀錄，格式：{ "正面內容": "精熟/不熟/完全不會" }

// ==========================================
// 4. 登入、登出與身分驗證邏輯 (家教網 2.0 雲端版)
// ==========================================
loginBtn.addEventListener('click', () => {
    signInWithPopup(auth, provider).catch(error => console.error("登入失敗：", error));
});

logoutBtn.addEventListener('click', () => {
    signOut(auth).catch(error => console.error("登出失敗：", error));
});

// 🌟 注意這裡的 callback 函式加上了 async，因為我們要等待資料庫回應
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // 先顯示基礎框架，讓使用者知道正在載入
        loginPanel.style.display = 'none'; 
        topNav.style.display = 'flex';     
        menuBtn.style.display = 'block'; 

        try {
            // 🔍 向 Firestore 查詢這個信箱有沒有在 VIP 名單 (users 集合) 裡
            const q = query(collection(db, "users"), where("email", "==", user.email));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                // ❌ 找不到資料：不在名單內的陌生人
                alert("⛔ 抱歉，此 Google 帳號未授權使用本系統！請使用老師指定的帳號登入。");
                signOut(auth); // 強制登出
                return; // 提早結束函式
            }

            // ✅ 找到資料了！把這名使用者的身分 (role) 與姓名 (name) 取出來
            const userData = querySnapshot.docs[0].data();

            if (userData.role === "admin") {
                // 👑 老師身分
                isAdmin = true;
                currentLoggedInStudent = ""; 
                adminPanel.style.display = 'block';
                studentPanel.style.display = 'none';
                adminStudentList.style.display = 'block';
                adminTaskPanel.style.display = 'none';
            } else if (userData.role === "student") {
                // 🧑‍🎓 學生身分
                isAdmin = false;
                currentLoggedInStudent = userData.name; // 從資料庫動態抓出他的名字
                adminPanel.style.display = 'none';
                studentPanel.style.display = 'block';
                
                sectionTitle.innerText = `👋 歡迎回來，${currentLoggedInStudent}！`;
                sectionDesc.innerText = "請點擊左上角選單 (☰) 選擇你要查看「講義」還是「練習題」。";
                
                subjectArea.style.display = 'none';
                modeArea.style.display = 'none';
                studentTaskList.innerHTML = '';
                if(document.getElementById('search-area')) document.getElementById('search-area').style.display = 'none';
                if(document.getElementById('student-dashboard')) document.getElementById('student-dashboard').style.display = 'block';
                if(typeof loadStudentDashboard === "function") loadStudentDashboard();
                if(document.getElementById('weekly-progress-area')) {
                    document.getElementById('weekly-progress-area').style.display = 'block';
                        if(typeof loadWeeklyProgress === "function") loadWeeklyProgress();
                    }
            }

        } catch (error) {
            console.error("驗證身分時發生錯誤：", error);
            alert("伺服器連線異常，請稍後再試。");
            signOut(auth); // 若資料庫出錯為求安全先登出
        }

    } else {
        // 未登入狀態
        isAdmin = false;
        currentLoggedInStudent = "";
        loginPanel.style.display = 'block';
        topNav.style.display = 'none';
        adminPanel.style.display = 'none';
        studentPanel.style.display = 'none';
        sidebar.classList.remove('active'); 
    }
});

// ==========================================
// 5. 通用 UI 互動邏輯 (側邊欄)
// ==========================================
menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', (e) => {
        currentType = e.target.getAttribute('data-type');
        
        if (isAdmin) {
            // 【老師視角】
            if (currentType === "首頁" || currentType === "本週進度") {
                alert("📅 老師，首頁與進度表為學生專屬畫面。如需查看，請使用「模擬視角」功能！");
                sidebar.classList.remove('active');
                return;
            }
            if (selectedStudents.length === 0) {
                alert("請先在畫面上選擇至少一位學生！");
                sidebar.classList.remove('active');
                return;
            }
            
            // 老師端先全部隱藏
            // 老師端先全部隱藏
            adminSubjectArea.style.display = 'none';
            adminUploadArea.style.display = 'none'; 
            adminHistoryArea.style.display = 'none';
            if (adminFlashcardReportArea) adminFlashcardReportArea.style.display = 'none';
            if (adminBasicSkillsReportArea) adminBasicSkillsReportArea.style.display = 'none'; // ➕ 新增

            if (currentType === "閃字卡") {
                if (selectedStudents.length > 1) {
                    alert("請「只選擇一位學生」來查看他的閃字卡診斷報告！");
                    sidebar.classList.remove('active');
                    return;
                }
                adminFlashcardReportArea.style.display = 'block';
                if (typeof loadAdminFlashcardDropdown === "function") loadAdminFlashcardDropdown();
            } else if (currentType === "基本功") {
                // ➕ 新增：老師查看基本功紀錄
                if (selectedStudents.length > 1) {
                    alert("請「只選擇一位學生」來查看他的基本功練功紀錄！");
                    sidebar.classList.remove('active');
                    return;
                }
                adminBasicSkillsReportArea.style.display = 'block';
                if (adminBasicSkillsDate) adminBasicSkillsDate.value = getLocalDateStr(); // 預設今日
                loadAdminBasicSkillsReport();
            } else {
                adminSubjectArea.style.display = 'block';
            }

        } else {
            // 【學生視角與模擬視角】
            const searchArea = document.getElementById('search-area');
            const weeklyProgressArea = document.getElementById('weekly-progress-area');
            const dashboardArea = document.getElementById('student-dashboard');
            
            // 學生端先全部隱藏
            subjectArea.style.display = 'none';
            modeArea.style.display = 'none';
            if (searchArea) searchArea.style.display = 'none';
            if (dashboardArea) dashboardArea.style.display = 'none';
            if (weeklyProgressArea) weeklyProgressArea.style.display = 'none';
            if (studentFlashcardArea) studentFlashcardArea.style.display = 'none';
            if (studentBasicSkillsArea) studentBasicSkillsArea.style.display = 'none';
            document.getElementById('student-task-list').innerHTML = '';
            
            if (currentType === "首頁") {
                sectionTitle.innerText = `👋 歡迎回來，${currentLoggedInStudent}！`;
                sectionDesc.innerText = "以下是你的最新學習動態與本週專屬任務：";
                if (dashboardArea) { dashboardArea.style.display = 'block'; loadStudentDashboard(); }
                if (weeklyProgressArea) { weeklyProgressArea.style.display = 'block'; loadWeeklyProgress(); }
                
            } else if (currentType === "本週進度") {
                sectionTitle.innerText = "📅 本週進度";
                sectionDesc.innerText = "以下是你本週的專屬學習目標，請依照進度確實完成喔！";
                if (weeklyProgressArea) { weeklyProgressArea.style.display = 'block'; loadWeeklyProgress(); }
                
            } else if (currentType === "閃字卡") {
                sectionTitle.innerText = "📇 閃字卡診斷";
                sectionDesc.innerText = "透過字卡檢測自己的熟悉度，老師會依此幫你製作專屬講義喔！";
                if (studentFlashcardArea) {
                    studentFlashcardArea.style.display = 'block';
                    flashcardSelectionArea.style.display = 'block';
                    flashcardTestArea.style.display = 'none';
                    if (typeof loadStudentFlashcardDecks === "function") loadStudentFlashcardDecks();
                }
            } else if (currentType === "基本功") {
                sectionTitle.innerText = "🔥 基本功道場";
                sectionDesc.innerText = "紮實的計算功底是拿高分的關鍵！請選擇你想修練的單元。";
                if (studentBasicSkillsArea) {
                    studentBasicSkillsArea.style.display = 'block';
                    basicSkillsSelection.style.display = 'block';
                    basicSkillsPracticeRoom.style.display = 'none';
                }
            } else {
                sectionTitle.innerText = currentType === "講義" ? "📖 講義區" : "✏️ 練習題區";
                sectionDesc.innerText = "請選擇科目：";
                subjectArea.style.display = 'block';
                document.querySelectorAll('.subject-btn, .mode-btn').forEach(btn => btn.classList.remove('selected'));
            }
        }
        sidebar.classList.remove('active'); 
    });
});


// ==========================================
// 6. 老師端專屬功能
// ==========================================

// 6-1. 選擇學生 (多選)
document.querySelectorAll('.admin-student-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const studentName = e.target.getAttribute('data-student');
        if (selectedStudents.includes(studentName)) {
            selectedStudents = selectedStudents.filter(name => name !== studentName);
            e.target.classList.remove('selected');
        } else {
            selectedStudents.push(studentName);
            e.target.classList.add('selected');
        }
        confirmStudentsBtn.style.display = selectedStudents.length > 0 ? 'block' : 'none';
    });
});

// 6-2. 確認選擇學生
confirmStudentsBtn.addEventListener('click', () => {
    adminStudentList.style.display = 'none';
    adminTaskPanel.style.display = 'block';
    adminSelectedStudentTitle.innerText = `🧑‍🎓 目前管理：${selectedStudents.join('、')}`;
    
    if (selectedStudents.length === 1) {
        adminSelectedStudent = selectedStudents[0];
        if (currentSubject && currentType) loadAdminHistory();
    } else {
        adminSelectedStudent = "";
        adminHistoryArea.style.display = 'none'; 
    }
});

// 6-3. 返回學生列表
backToStudentsBtn.addEventListener('click', () => {
    selectedStudents = [];
    adminSelectedStudent = "";
    document.querySelectorAll('.admin-student-btn').forEach(btn => btn.classList.remove('selected'));
    confirmStudentsBtn.style.display = 'none';
    adminStudentList.style.display = 'block';
    adminTaskPanel.style.display = 'none';
});

// 6-4. 選擇科目
document.querySelectorAll('.admin-subject-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        currentSubject = e.target.getAttribute('data-subject');
        adminUploadArea.style.display = 'block';
        adminUploadTitle.innerText = `發布【${currentSubject}】${currentType}`;
        
        uploadPdfSection.style.display = 'none';
        uploadImgSection.style.display = 'none';
        const quizSection = document.getElementById('upload-quiz-section');
        if(quizSection) quizSection.style.display = 'none';

        if (currentType === "講義") {
            uploadPdfSection.style.display = 'block';
        } else if (currentType === "練習題") {
            uploadImgSection.style.display = 'block';
        } else if (currentType === "線上測驗") {
            if(quizSection) quizSection.style.display = 'block';
        }
        loadAdminHistory();
    });
});

// 6-5. 通用 Cloudinary 上傳函式
async function uploadFileToCloudinary(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("Cloudinary 錯誤詳情：", errorData);
        throw new Error('Cloudinary 上傳失敗');
    }
    
    const data = await response.json();
    let finalUrl = data.secure_url;
    finalUrl = finalUrl.replace(/\.heic$/i, '.jpg').replace(/\.heif$/i, '.jpg');

    return { url: finalUrl, publicId: data.public_id };
}
// 【新增武器 A】使用 Promise.all 讓多張圖片「同時」平行上傳，節省時間
async function uploadMultipleFilesToCloudinary(files) {
    const uploadPromises = Array.from(files).map(file => uploadFileToCloudinary(file));
    return await Promise.all(uploadPromises); // 回傳的是一個包含所有物件的陣列
}

// ➕ 新增：用於將逗號分隔的自訂名稱字串解析為與檔案數量一致的陣列（不足時自動補空字串）
function parsePdfNames(inputVal, fileCount) {
    let names = [];
    if (inputVal) {
        names = inputVal.split(',').map(s => s.trim());
    }
    while (names.length < fileCount) {
        names.push("");
    }
    return names;
}

// 🔴 升級版武器 B：支援 PDF 自訂名稱顯示的小工具 (新增第三個參數 customPdfNames)
function generateGalleryHTML(urlData, badgeColor = "#3498db", customPdfNames = []) {
    let urls = [];
    if (Array.isArray(urlData)) {
        urls = urlData;
    } else if (typeof urlData === "string" && urlData !== "") {
        urls = [urlData];
    }

    if (urls.length === 0) return "";

    let html = `<div class="image-gallery">`;
    urls.forEach((url, index) => {
        // 🌟 核心魔法：判斷網址是否為 PDF (忽略大小寫與網址參數)
        const isPdf = url.toLowerCase().split('?')[0].endsWith('.pdf');
        
        // 🔍 取得對應位置的自訂名稱 (如果沒有傳入或留空則為空字串)
        const customName = (customPdfNames && customPdfNames[index]) ? customPdfNames[index] : "";

        html += `
            <div class="image-card" style="display: flex; flex-direction: column; justify-content: center; align-items: center; background: #fdfdfd;">
                <div class="image-badge" style="background-color: ${badgeColor}; z-index: 10;">${index + 1}</div>
                ${isPdf 
                    ? `<a href="${url}" target="_blank" style="text-decoration: none; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; min-height: 120px; color: ${badgeColor};">
                           <span style="font-size: 40px; margin-bottom: 8px;">📄</span>
                           ${customName ? `<span style="font-weight: bold; font-size: 14px; margin-bottom: 4px; color: #333; text-align: center; padding: 0 5px; word-break: break-all;">${customName}</span>` : ""}
                           <span style="font-weight: normal; font-size: 12px; color: ${badgeColor};">點擊查看 PDF</span>
                       </a>`
                    : `<img src="${url}" onclick="window.open(this.src)" style="cursor: pointer; object-fit: cover; width: 100%; height: 100%;">`
                }
            </div>
        `;
    });
    html += `</div>`;
    return html;
}

// 6-6. 發布講義 (PDF)
publishPdfBtn.addEventListener('click', async () => {
    const title = handoutTitleInput.value;
    const file = handoutFileInput.files[0];

    if (!title || !file) {
        alert("請完整輸入講義標題並選擇 PDF 檔案！");
        return;
    }

    try {
        publishPdfBtn.innerText = "上傳中...";
        publishPdfBtn.disabled = true;

        const uploadResult = await uploadFileToCloudinary(file);

        await addDoc(collection(db, "tasks"), {
                students: selectedStudents,
                subject: currentSubject,
                type: "講義",
                mode: adminModeSelect.value,
                title: title,
                originalFileName: file.name,
                fileUrl: uploadResult.url,
                cloudinaryId: uploadResult.publicId,
                timestamp: serverTimestamp()
            });
        

        alert(`🎉 講義已成功發布給：${selectedStudents.join('、')}！`);
        
        handoutTitleInput.value = "";
        handoutFileInput.value = "";
        loadAdminHistory();
    } catch (error) {
        console.error(error);
        alert("發布失敗，請檢查控制台。");
    } finally {
        publishPdfBtn.innerText = "發布講義 (PDF)";
        publishPdfBtn.disabled = false;
    }
});

// 6-6.5 發布線上測驗
const publishQuizBtn = document.getElementById('publish-quiz-btn');
if (publishQuizBtn) {
    publishQuizBtn.addEventListener('click', async () => {
        const title = document.getElementById('quiz-title').value;
        const timeLimit = document.getElementById('quiz-time-limit').value;
        const file = document.getElementById('quiz-file').files[0];

        if (!title || !timeLimit || !file || selectedStudents.length === 0) {
            alert("請完整輸入標題、測驗時間、選擇 PDF，並勾選學生！");
            return;
        }

        try {
            publishQuizBtn.innerText = "上傳並發布中...";
            publishQuizBtn.disabled = true;

            const uploadResult = await uploadFileToCloudinary(file);

            // 每位學生派發獨立的測驗副本
            const addPromises = selectedStudents.map(studentName => {
                return addDoc(collection(db, "tasks"), {
                    students: [studentName],
                    subject: currentSubject,
                    type: "線上測驗",
                    mode: adminModeSelect.value,
                    title: title,
                    timeLimit: parseInt(timeLimit),
                    fileUrl: uploadResult.url, 
                    status: "未完成",
                    studentReplyUrls: [],           
                    teacherFeedbackUrls: [],        
                    timestamp: serverTimestamp()
                });
            });

            await Promise.all(addPromises);
            alert(`🎉 線上測驗已成功發布給：${selectedStudents.join('、')}！`);
            
            document.getElementById('quiz-title').value = "";
            document.getElementById('quiz-time-limit').value = "";
            document.getElementById('quiz-file').value = "";
            loadAdminHistory();
        } catch (error) {
            console.error(error);
            alert("發布失敗，請檢查網路。");
        } finally {
            publishQuizBtn.innerText = "發布線上測驗";
            publishQuizBtn.disabled = false;
        }
    });
}

// ==========================================
// 6-7. 發布題目 (圖片) - 2.5 陣列共享完整升級版
// ==========================================
publishImgBtn.addEventListener('click', async () => {
    const title = exerciseTitleInput.value;
    const files = exerciseFileInput.files; 
    const hint = exerciseHintInput.value;
    
    const pdfNameInput = document.getElementById('exercise-pdf-name');
    const pdfNamesText = pdfNameInput ? pdfNameInput.value : "";

    if (!title || files.length === 0 || selectedStudents.length === 0) {
        alert("請完整輸入題目名稱、選擇學生並至少上傳一張圖片！");
        return;
    }

    try {
        publishImgBtn.innerText = "上傳中...";
        publishImgBtn.disabled = true;

        const uploadResults = await uploadMultipleFilesToCloudinary(files);
        const fileUrls = uploadResults.map(res => res.url);
        const cloudinaryIds = uploadResults.map(res => res.publicId);
        const exercisePdfNames = parsePdfNames(pdfNamesText, files.length);

        // 🌟 修正核心：不再共用單一文件，而是替每一位勾選的學生派發「獨立的作業副本」
        const addPromises = selectedStudents.map(studentName => {
            return addDoc(collection(db, "tasks"), {
                students: [studentName], // 這裡改為只放單一學生，但維持陣列格式以相容既有的搜尋邏輯
                subject: currentSubject,
                type: "練習題",
                mode: adminModeSelect.value,
                title: title,
                hint: hint,
                fileUrls: fileUrls,             
                cloudinaryIds: cloudinaryIds,   
                exercisePdfNames: exercisePdfNames, 
                status: "未完成",
                studentReplyUrls: [],           
                studentReplyPdfNames: [],           
                teacherFeedbackUrls: [],        
                teacherFeedbackPdfNames: [],        
                timestamp: serverTimestamp()
            });
        });

        // 等待所有學生的作業副本都建立完成
        await Promise.all(addPromises);

        alert(`🎉 題目已成功發布！每位學生皆已收到專屬的作業副本。`);
        
        exerciseTitleInput.value = "";
        exerciseFileInput.value = "";
        exerciseHintInput.value = "";
        if (pdfNameInput) pdfNameInput.value = ""; 
        
        loadAdminHistory(); 
    } catch (error) {
        console.error(error);
        alert("發布失敗，請檢查控制台。");
    } finally {
        publishImgBtn.innerText = "發布題目 (圖片)";
        publishImgBtn.disabled = false;
    }
});

// 6-8. 載入老師歷史紀錄
async function loadAdminHistory() {
    if (!adminSelectedStudent) return; // 防呆：多選時不顯示歷史
    
    adminHistoryArea.style.display = 'block';
    adminHistoryList.innerHTML = "<p style='color:#7f8c8d;'>🔄 讀取過往紀錄中...</p>";

    try {
        const q = query(collection(db, "tasks"),
            where("students", "array-contains", adminSelectedStudent),
            where("subject", "==", currentSubject),
            where("type", "==", currentType)
        );
        
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            adminHistoryList.innerHTML = "<p style='color:#7f8c8d;'>目前這個科目還沒有發布過任何內容喔！</p>";
            return;
        }

        let tasks = [];
        querySnapshot.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
        tasks.sort((a, b) => {
            const timeA = a.timestamp ? a.timestamp.toMillis() : Date.now();
            const timeB = b.timestamp ? b.timestamp.toMillis() : Date.now();
            return timeB - timeA;
        });

        let htmlContent = "";
        
        tasks.forEach(task => {
            const modeBadge = task.mode ? `<span style="background: #bdc3c7; color: #fff; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: 10px;">${task.mode}</span>` : "";
            const studentsDisplay = task.students ? task.students.join('、') : (task.student || '未指定');

            // 🌟 改變 1：將整張卡片改為 details 摺疊結構
            htmlContent += `
                <div style="margin-bottom: 15px;">
                    <details style="background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; cursor: pointer; transition: all 0.3s ease; overflow: hidden;">
                        
                        <summary style="padding: 15px; outline: none; user-select: none; border-bottom: 1px solid transparent; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;">
                            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                <span style="font-size: 15px; font-weight: bold; color: ${task.type === '講義' ? '#2c3e50' : '#e67e22'};">
                                    ${task.type === '講義' ? '📄' : '📝'} ${task.title}
                                </span>
                                ${modeBadge}
                            </div>
                            <span style="font-size: 13px; color: #34495e; font-weight: bold; background: #eef2f5; padding: 4px 10px; border-radius: 20px;">
                                🧑‍🎓 ${studentsDisplay}
                            </span>
                        </summary>
                        
                        <div style="padding: 0 15px 15px 15px; border-top: 1px dashed #ccc; cursor: auto;">
                            
                            <div style="display: flex; justify-content: flex-end; margin-bottom: 10px;">
                                <button class="admin-delete-task-btn" data-id="${task.id}" style="background: #fdf2e9; border: 1px solid #fadbd8; color: #e74c3c; cursor: pointer; font-size: 12px; font-weight: bold; padding: 5px 10px; border-radius: 6px;">🗑️ 刪除此筆紀錄</button>
                            </div>
            `;

            if (task.type === "講義") {
                htmlContent += `
                    <p style="font-size: 10px; color: #bdc3c7; margin-bottom: 5px;">雲端 ID: ${task.cloudinaryId || '無'}</p>
                    <a href="${task.fileUrl}" target="_blank" class="primary-btn" style="display:inline-block; text-decoration:none; background-color:#3498db; padding: 8px 15px; width:auto;">🔍 查看已發布講義</a>
                `;
            } else if (task.type === "練習題" || task.type === "線上測驗") { // 🌟 加上線上測驗，讓它共用批改介面
                const cloudIdsDisplay = task.cloudinaryIds ? task.cloudinaryIds.join(', ') : (task.cloudinaryId || '無');
                htmlContent += `
                    <p style="font-size: 10px; color: #bdc3c7; margin-bottom: 5px; word-break: break-all;">雲端 IDs: ${cloudIdsDisplay}</p>
                    <div style="margin-bottom: 10px;">
                        <span style="color: #e67e22; font-weight: bold;">🔍 原題目 / 測驗卷：</span>
                        
${generateGalleryHTML(task.fileUrls || task.fileUrl, '#e67e22', task.exercisePdfNames || [])}
                    </div>
                    <div style="margin-top: 15px;">
                `;

                if (task.status === "已完成") {
                    htmlContent += `
                        <div style="background: #e8f8f5; border-left: 4px solid #27ae60; padding: 10px; border-radius: 4px;">
                            <details style="cursor: pointer;">
                                <summary style="color: #27ae60; font-weight: bold; outline: none; user-select: none;">
                                    ✅ 學生已繳交作業 (點擊展開)
                                </summary>
                                <div style="margin-top: 12px;">
                                    ${generateGalleryHTML(task.studentReplyUrls || task.studentReplyUrl, '#27ae60', task.studentReplyPdfNames || [])}
                                </div>
                            </details>
                        </div>
                    `;

                    const hasFeedback = task.teacherFeedbackUrls?.length > 0 || !!task.teacherFeedbackUrl;

                     



// 3. 老師已回傳批改 (帶入 task.teacherFeedbackPdfNames 且在詳情內新增補充上傳功能)：
if (hasFeedback) {
    htmlContent += `
        <div style="margin-top: 15px; background: #f4ecf7; border-left: 4px solid #8e44ad; padding: 10px; border-radius: 4px; position: relative;">
            <details style="cursor: pointer;">
                <summary style="color: #8e44ad; font-weight: bold; outline: none; user-select: none;">
                    👩‍🏫 已回傳批改 (點擊展開)
                </summary>
                <div style="margin-top: 12px;">
                    ${generateGalleryHTML(task.teacherFeedbackUrls || task.teacherFeedbackUrl, '#8e44ad', task.teacherFeedbackPdfNames || [])}
                    
                    <div style="margin-top: 15px; border-top: 1px dashed #8e44ad; padding-top: 15px;">
                        <label style="font-weight: bold; color: #8e44ad; display: block; margin-bottom: 8px; font-size: 13px;">➕ 補充上傳批改後的圖片/PDF (可多選)：</label>
                        <input type="file" id="append-feedback-file-${task.id}" accept="application/pdf, .pdf, image/jpeg, image/png, image/heic, image/heif, .heic, .heif" multiple style="width: 100%; margin-bottom: 10px; font-size: 12px;">
                        <input type="text" id="append-feedback-pdf-name-${task.id}" placeholder="補充 PDF 顯示名稱 (選填，多個以逗號分隔)" style="width: 100%; padding: 8px; margin-bottom: 10px; border-radius: 8px; border: 1px solid #ddd; box-sizing: border-box; font-size: 12px;">
                        <button class="primary-btn admin-append-feedback-btn" data-id="${task.id}" style="background-color: #8e44ad; padding: 6px 12px; width: auto; font-size: 13px;">送出補充批改</button>
                    </div>

                    <button class="admin-retract-feedback-btn" data-id="${task.id}" style="margin-top: 15px; background: #fff; border: 1px solid #8e44ad; color: #8e44ad; padding: 5px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: bold; width: 100%;">
                        🔄 傳錯了？收回此批改
                    </button>
                </div>
            </details>
        </div>
    `;
} else {
    // ➕ 如果還沒有任何批改，原始批改介面也加入 PDF 顯示名稱自訂欄位
    htmlContent += `
        <div style="margin-top: 15px; border-top: 1px dashed #ccc; padding-top: 15px;">
            <label style="font-weight: bold; color: #8e44ad; display: block; margin-bottom: 8px;">👩‍🏫 上傳批改後的圖片/PDF (可多選)：</label>
            <input type="file" id="feedback-file-${task.id}" accept="application/pdf, .pdf, image/jpeg, image/png, image/heic, image/heif, .heic, .heif" multiple style="width: 100%; margin-bottom: 10px;">
            <input type="text" id="feedback-pdf-name-${task.id}" placeholder="PDF 顯示名稱 (選填，多個以逗號分隔)" style="width: 100%; padding: 8px; margin-bottom: 10px; border-radius: 8px; border: 1px solid #ddd; box-sizing: border-box; font-size: 13px;">
            <button class="primary-btn admin-submit-feedback-btn" data-id="${task.id}" style="background-color: #8e44ad; padding: 8px 15px; width: auto;">送出多張批改</button>
        </div>
    `;
}
                } else {
                    htmlContent += `<p style="color: #e74c3c; font-weight: bold; background: #fdf2e9; padding: 10px; border-radius: 4px; border-left: 4px solid #e74c3c;">⏳ 學生尚未繳交</p>`;
                }
                htmlContent += `</div>`; // 結束練習題狀態區塊
            }
            htmlContent += `</div></details></div>`; // 結束主要內容區與 details 標籤
        });
        
        adminHistoryList.innerHTML = htmlContent;

    } catch (error) {
        console.error("讀取紀錄失敗：", error);
        adminHistoryList.innerHTML = "<p style='color:#e74c3c;'>讀取失敗，請檢查網路連線。</p>";
    }
}

// ==========================================
// 7. 學生端專屬功能
// ==========================================

// ==========================================
// 🌟 7-0. 載入學生最新動態儀表板 (支援 14 天自動隱藏機制)
// ==========================================
async function loadStudentDashboard() {
    const dashboardContent = document.getElementById('student-dashboard-content');
    if (!dashboardContent) return;

    dashboardContent.innerHTML = "<p style='color: #7f8c8d; font-size: 13px; margin: 0;'>🔄 正在掃描你的最新任務與老師回饋...</p>";

    try {
        const q = query(collection(db, "tasks"), 
            where("students", "array-contains", currentLoggedInStudent),
            where("type", "==", "練習題")
        );
        
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            dashboardContent.innerHTML = "<p style='color: #27ae60; font-weight: bold; margin: 0;'>🎉 目前沒有任何近期的任務喔！</p>";
            return;
        }

        let pendingTasks = []; 
        let gradedTasks = [];  

        // 🌟 新增：設定時間過濾基準
        const now = Date.now();
        const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000; // 14天的毫秒數

        snapshot.forEach(doc => {
            const task = doc.data();
            
            if (task.status === "未完成") {
                // 取出發布時間
                const taskTime = task.timestamp ? task.timestamp.toMillis() : 0;
                // 判斷：(現在時間 - 發布時間) 小於等於兩週，才顯示在首頁待辦
                if (now - taskTime <= TWO_WEEKS_MS) {
                    pendingTasks.push(task);
                }
            } 
            else if (task.status === "已完成" && (task.teacherFeedbackUrls?.length > 0 || !!task.teacherFeedbackUrl)) {
                // 取出批改時間 (若無批改時間戳記，則退回用繳交時間)
                const feedbackTime = task.feedbackTimestamp ? task.feedbackTimestamp.toMillis() : (task.replyTimestamp ? task.replyTimestamp.toMillis() : 0);
                // 判斷：(現在時間 - 批改時間) 小於等於兩週，才顯示在首頁最新批改
                if (now - feedbackTime <= TWO_WEEKS_MS) {
                    gradedTasks.push(task);
                }
            }
        });

        // 如果過濾完兩週內的資料後發現都是空的
        if (pendingTasks.length === 0 && gradedTasks.length === 0) {
            dashboardContent.innerHTML = "<p style='color: #27ae60; font-weight: bold; margin: 0; font-size: 14px;'>🎉 近期沒有積欠的作業，批改也都確認過囉！</p>";
            return;
        }

        // 分別進行降冪排序 (新的在上面)
        pendingTasks.sort((a, b) => {
            const timeA = a.timestamp ? a.timestamp.toMillis() : 0;
            const timeB = b.timestamp ? b.timestamp.toMillis() : 0;
            return timeB - timeA; 
        });

        gradedTasks.sort((a, b) => {
            const timeA = a.feedbackTimestamp ? a.feedbackTimestamp.toMillis() : (a.replyTimestamp ? a.replyTimestamp.toMillis() : 0);
            const timeB = b.feedbackTimestamp ? b.feedbackTimestamp.toMillis() : (b.replyTimestamp ? b.replyTimestamp.toMillis() : 0);
            return timeB - timeA;
        });

        let html = "";

        // 區塊 A：未完成的作業 (紅字)
        if (pendingTasks.length > 0) {
            html += `<div style="margin-bottom: ${gradedTasks.length > 0 ? '15px' : '0'};">`;
            html += `<h4 style="margin: 0 0 8px 0; color: #c0392b; font-size: 14px;">🚨 近期待繳交：</h4>`;
            html += `<ul style="margin: 0; padding-left: 20px; color: #c0392b; font-size: 14px; line-height: 1.6;">`;
            pendingTasks.forEach(task => {
                html += `<li><strong>【${task.subject}】</strong> ${task.title}</li>`;
            });
            html += `</ul></div>`;
        } else {
            html += `<div style="margin-bottom: ${gradedTasks.length > 0 ? '15px' : '0'};">`;
            html += `<p style="color: #27ae60; font-weight: bold; margin: 0; font-size: 14px;">🎉 太棒了！近期沒有任何積欠的作業！</p>`;
            html += `</div>`;
        }

        // 區塊 B：已經批改的作業 (綠字)
        if (gradedTasks.length > 0) {
            html += `<div style="border-top: 1px dashed #ccc; padding-top: 12px;">`;
            html += `<h4 style="margin: 0 0 8px 0; color: #27ae60; font-size: 14px;">✅ 兩週內最新批改 (點選左側選單查看)：</h4>`;
            html += `<ul style="margin: 0; padding-left: 20px; color: #27ae60; font-size: 14px; line-height: 1.6;">`;
            gradedTasks.forEach(task => {
                html += `<li><strong>【${task.subject}】</strong> ${task.title}</li>`;
            });
            html += `</ul></div>`;
        }

        dashboardContent.innerHTML = html;

    } catch (error) {
        console.error("讀取學生儀表板失敗：", error);
        dashboardContent.innerHTML = "<p style='color: #e74c3c; margin: 0; font-size: 13px;'>讀取失敗，請檢查網路連線。</p>";
    }
}

// 7-1. 點擊科目
document.querySelectorAll('.subject-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // 🌟 新增：清除所有科目按鈕的高光，並點亮當下點擊的這顆
        document.querySelectorAll('.subject-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
        
        // 🌟 新增：因為切換了科目，要把「模式(進度/複習)」的高光清空，要求學生重選
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('selected'));

        currentSubject = e.target.getAttribute('data-subject');
        selectedSubjectLabel.innerText = `【${currentSubject}】`;
        modeArea.style.display = 'block';

        if (studentTaskList) {
            studentTaskList.innerHTML = `<p style='text-align:center; color:#7f8c8d; background:#f8f9fa; padding:15px; border-radius:8px;'>請點擊上方的「學校進度」或「學測複習」來載入【${currentSubject}】的內容。</p>`;
        }
    });
});

// 7-2. 點擊模式抓取資料
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');

        const currentMode = e.target.getAttribute('data-mode');
        
        if (!studentTaskList) return;
        studentTaskList.innerHTML = "<p style='text-align:center; color:#7f8c8d;'>🔄 努力抓取資料中...</p>";

        try {
            const q = query(collection(db, "tasks"),
                where("students", "array-contains", currentLoggedInStudent), 
                where("subject", "==", currentSubject),
                where("type", "==", currentType),
                where("mode", "==", currentMode)
            );

            const querySnapshot = await getDocs(q);
studentTaskList.innerHTML = ""; 

if (querySnapshot.empty) {
    const emptyMessage = currentType === "講義" ? "目前尚未有講義喔！📚" : "目前沒有未完成的作業喔！🎉";
    studentTaskList.innerHTML = `<p style='text-align:center; color:#7f8c8d;'>${emptyMessage}</p>`;
    return;
}

// 🌟 新增 1：先將抓到的所有資料放進一個陣列中
let tasksData = [];
querySnapshot.forEach((documentSnapshot) => {
    tasksData.push({
        id: documentSnapshot.id,      // 把文件 ID 也存進去
        ...documentSnapshot.data()    // 展開所有資料內容
    });
});

// 🌟 新增 2：對陣列進行時間排序 (越新的 timestamp 排越前面)
tasksData.sort((a, b) => {
    const timeA = a.timestamp ? a.timestamp.toMillis() : 0;
    const timeB = b.timestamp ? b.timestamp.toMillis() : 0;
    return timeB - timeA; // B 減 A 代表由大到小 (新到舊)
});

// 🌟 新增 3：將原本的 querySnapshot.forEach 改成對排序好的 tasksData 跑迴圈
tasksData.forEach((task) => {
    const taskId = task.id; 
    const modeBadge = task.mode ? `<span style="background: #95a5a6; color: white; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold;">${task.mode}</span>` : '';

    const taskCard = document.createElement('div');
    taskCard.className = 'card task-item-card';
    taskCard.style.marginTop = '15px';
    taskCard.style.border = '1px solid #e0e0e0';
    taskCard.style.padding = '0'; 
    taskCard.style.overflow = 'hidden';

    if (task.type === "講義") {
        // 🌟 講義專屬 Color Code (藍色邊框)
        taskCard.style.borderLeft = '5px solid #3498db';
        const downloadFileName = task.originalFileName || `${task.title}.pdf`;
        
        taskCard.innerHTML = `
            <details style="background: #fff; cursor: pointer; transition: all 0.3s ease;">
                <summary class="task-summary" style="padding: 15px; font-size: 16px; font-weight: bold; color: #2c3e50; outline: none; user-select: none; border-bottom: 1px solid transparent; display: flex; justify-content: space-between; align-items: center;">
                    <span>📄 ${task.title}</span>
                    <span style="background: #ebf5fb; color: #3498db; border: 1px solid #aed6f1; padding: 3px 8px; border-radius: 12px; font-size: 12px;">📖 講義</span>
                </summary>
                <div style="padding: 0 15px 15px 15px; border-top: 1px dashed #eee; cursor: auto; background: #fafbfc;">
                    <div style="display: flex; gap: 10px; margin-top: 5px;">
                        <a href="${task.fileUrl}" target="_blank" class="primary-btn" style="flex: 1; box-sizing: border-box; text-align:center; text-decoration:none; background-color:#3498db; padding: 10px;">🔍 線上觀看</a>
                        <button class="primary-btn student-download-pdf-btn" data-url="${task.fileUrl}" data-filename="${downloadFileName}" style="flex: 1; background-color:#27ae60; padding: 10px;">⬇️ 儲存檔案</button>
                    </div>
                </div>
            </details>
        `;
    } else if (task.type === "練習題") {
        const isCompleted = task.status === "已完成";
        const hasFeedback = task.teacherFeedbackUrls?.length > 0 || !!task.teacherFeedbackUrl; 

        // 🌟 練習題 Color Code 邏輯判斷
        let statusColor = "#e74c3c"; // 預設未繳交 (紅)
        let statusBadge = `<span style="background: #fdf2e9; color: #e74c3c; border: 1px solid #fadbd8; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">🚨 未繳交</span>`;

        if (isCompleted) {
            if (hasFeedback) {
                statusColor = "#8e44ad"; // 已批改 (紫)
                statusBadge = `<span style="background: #f4ecf7; color: #8e44ad; border: 1px solid #d7bde2; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">👩‍🏫 已批改</span>`;
            } else {
                statusColor = "#27ae60"; // 已繳交 (綠)
                statusBadge = `<span style="background: #e8f8f5; color: #27ae60; border: 1px solid #a9dfbf; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">✅ 已繳交</span>`;
            }
        }

        // 將對應的顏色套用到卡片左側邊框
        taskCard.style.borderLeft = `5px solid ${statusColor}`;

        let innerHTML = `
            <details style="background: #fff; cursor: pointer; transition: all 0.3s ease;">
                <summary class="task-summary" style="padding: 15px; font-size: 16px; font-weight: bold; color: #2c3e50; outline: none; user-select: none; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; border-bottom: 1px solid transparent;">
                    📝 ${task.title} ${modeBadge}
                    ${statusBadge} <!-- 🌟 狀態標籤自動靠右顯示 -->
                </summary>
                <div style="padding: 0 15px 15px 15px; border-top: 1px dashed #eee; cursor: auto; background: #fafbfc;">
                    ${task.hint ? `<p style="background:#fff3cd; padding:10px; border-radius:8px; color:#856404; margin-top:0;">💡 老師叮嚀：${task.hint}</p>` : ''}
                    
                    <details style="cursor: pointer; margin-bottom: 15px; background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #e0e0e0;">
                        <summary style="font-weight: bold; color: #3498db; outline: none; user-select: none;">
                            🖼️ 點擊展開/收合題目圖片
                        </summary>
                        <div style="margin-top: 10px;">
                            ${generateGalleryHTML(task.fileUrls || task.fileUrl, '#e67e22', task.exercisePdfNames || [])}
                        </div>
                    </details>
                    <div style="background:#f8f9fa; padding:15px; border-radius:8px;">
        `;

    if (isCompleted) {
        innerHTML += `
            <details style="cursor: pointer; margin-bottom: 15px;">
                <summary style="color: #27ae60; font-weight: bold; outline: none; user-select: none;">✅ 已繳交作業 (點擊展開查看解答)</summary>
                <div style="margin-top: 12px;">
                    ${generateGalleryHTML(task.studentReplyUrls || task.studentReplyUrl, '#27ae60', task.studentReplyPdfNames || [])}
                </div>
            </details>
        `;

        if (hasFeedback) {
            innerHTML += `
                <div style="background: #f4ecf7; border-left: 4px solid #8e44ad; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                    <details open style="cursor: pointer;">
                        <summary style="color: #8e44ad; font-weight: bold; outline: none; user-select: none;">👩‍🏫 老師的批改回饋 (點擊收合)</summary>
                        <div style="margin-top: 12px;">
                            ${generateGalleryHTML(task.teacherFeedbackUrls || task.teacherFeedbackUrl, '#8e44ad', task.teacherFeedbackPdfNames || [])}
                        </div>
                    </details>
                </div>
            `;
        } else {
            innerHTML += `<button class="student-retract-btn" data-id="${taskId}" style="background: #ecf0f1; border: 1px solid #bdc3c7; color: #7f8c8d; padding: 8px 15px; border-radius: 8px; cursor: pointer; font-weight: bold; width: 100%; transition: 0.3s; margin-bottom: 15px;">🔄 傳錯了？點此收回作業</button>`;
        }

        // ➕ 新增：學生端「補充上傳解答檔案」的介面
        innerHTML += `
            <div style="background: #eef9f5; border-left: 4px solid #27ae60; padding: 15px; border-radius: 8px; margin-top: 15px;">
                <h4 style="margin-top: 0; color: #27ae60; font-size: 14px;">➕ 補充上傳更多解答：</h4>
                <input type="file" id="append-reply-file-${taskId}" accept="application/pdf, .pdf, image/jpeg, image/png, image/heic, image/heif, .heic, .heif" multiple style="margin-bottom: 10px; width: 100%;">
                <input type="text" id="append-reply-pdf-name-${taskId}" placeholder="補充 PDF 顯示名稱 (選填，多個以逗號分隔)" style="width: 100%; padding: 8px; margin-bottom: 10px; border-radius: 8px; border: 1px solid #ddd; box-sizing: border-box; font-size: 13px;">
                <button class="primary-btn student-append-reply-btn" data-id="${taskId}" style="background-color: #27ae60; padding: 8px 15px;">送出補充解答</button>
            </div>
        `;
    } else {
        innerHTML += `
            <h4 style="margin-top:0;">上傳你的解答：</h4>
            <input type="file" id="reply-file-${taskId}" accept="application/pdf, .pdf, image/jpeg, image/png, image/heic, image/heif, .heic, .heif" multiple style="margin-bottom: 10px; width: 100%;">
            <input type="text" id="reply-pdf-name-${taskId}" placeholder="PDF 顯示名稱 (選填，多個以逗號分隔)" style="width: 100%; padding: 8px; margin-bottom: 10px; border-radius: 8px; border: 1px solid #ddd; box-sizing: border-box; font-size: 13px;">
            <button class="primary-btn submit-reply-btn" data-id="${taskId}" style="background-color:#27ae60;">繳交作業</button>
        `;
    }
    innerHTML += `</div></div></details>`;
    taskCard.innerHTML = innerHTML;
}else if (task.type === "線上測驗") {
        const isCompleted = task.status === "已完成";
        const hasFeedback = task.teacherFeedbackUrls?.length > 0 || !!task.teacherFeedbackUrl; 
        
        let statusColor = isCompleted ? (hasFeedback ? "#8e44ad" : "#27ae60") : "#c0392b";
        let statusBadge = isCompleted 
            ? (hasFeedback ? `<span style="background: #f4ecf7; color: #8e44ad; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">👩‍🏫 已批改</span>` : `<span style="background: #e8f8f5; color: #27ae60; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">✅ 已交卷</span>`)
            : `<span style="background: #fadbd8; color: #c0392b; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: auto;">🚨 尚未測驗</span>`;

        taskCard.style.borderLeft = `5px solid ${statusColor}`;
        
        let innerHTML = `
            <details style="background: #fff; cursor: pointer; transition: all 0.3s ease;">
                <summary class="task-summary" style="padding: 15px; font-size: 16px; font-weight: bold; color: #2c3e50; outline: none; user-select: none; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                    ⏱️ ${task.title} (限時 ${task.timeLimit || 0} 分鐘) ${modeBadge}
                    ${statusBadge}
                </summary>
                <div style="padding: 15px; border-top: 1px dashed #eee; cursor: auto; background: #fafbfc;">
        `;

        if (isCompleted) {
            innerHTML += `
                <details style="cursor: pointer; margin-bottom: 15px;">
                    <summary style="color: #27ae60; font-weight: bold; outline: none; user-select: none;">✅ 已繳交的考卷 (點擊展開)</summary>
                    <div style="margin-top: 12px;">
                        ${generateGalleryHTML(task.studentReplyUrls || task.studentReplyUrl, '#27ae60', task.studentReplyPdfNames || [])}
                    </div>
                </details>
            `;
            if (hasFeedback) {
                innerHTML += `
                    <div style="background: #f4ecf7; border-left: 4px solid #8e44ad; padding: 10px; border-radius: 4px;">
                        <details open style="cursor: pointer;">
                            <summary style="color: #8e44ad; font-weight: bold; outline: none; user-select: none;">👩‍🏫 老師批改回饋</summary>
                            <div style="margin-top: 12px;">${generateGalleryHTML(task.teacherFeedbackUrls || task.teacherFeedbackUrl, '#8e44ad', task.teacherFeedbackPdfNames || [])}</div>
                        </details>
                    </div>`;
            }
        } else {
            // 🌟 整合外部 Vercel 測驗系統：將任務 ID、學生姓名、考卷網址等資訊打包進 URL 中
            const vercelAppUrl = "https://tutor-handwrite-quiz.vercel.app/";
            const queryParams = `?taskId=${taskId}&student=${encodeURIComponent(currentLoggedInStudent)}`;
            const targetUrl = vercelAppUrl + queryParams;

            innerHTML += `
                <div style="text-align: center; padding: 10px;">
                    <p style="color: #e74c3c; font-weight: bold; font-size: 14px; margin-bottom: 15px;">⚠️ 點擊下方按鈕將開啟「專屬測驗系統」新視窗，請準備好手寫筆！</p>
                    <!-- 使用 target="_blank" 開啟新分頁，保留家教網原本的畫面 -->
                    <a href="${targetUrl}" target="_blank" class="primary-btn" style="background-color: #c0392b; text-decoration: none; display: inline-block; box-sizing: border-box;">👉 前往線上測驗系統</a>
                </div>
            `;
        }
        innerHTML += `</div></details>`;
        taskCard.innerHTML = innerHTML;
        }

                studentTaskList.appendChild(taskCard);
            });

            if(document.getElementById('search-area')) {
                document.getElementById('search-area').style.display = 'block';
            }

            // 7-3. 綁定學生繳交作業按鈕事件
            document.querySelectorAll('.submit-reply-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
    const taskId = e.target.getAttribute('data-id');
    const fileInput = document.getElementById(`reply-file-${taskId}`);
    const nameInput = document.getElementById(`reply-pdf-name-${taskId}`); // ➕ 抓取自訂名稱欄位
    const files = fileInput.files;
    if (files.length === 0) { alert("請先選擇至少一張解答照片！"); return; }

    try {
        btn.innerText = "上傳多圖中...";
        btn.disabled = true;

        const uploadResults = await uploadMultipleFilesToCloudinary(files);
        const replyUrls = uploadResults.map(res => res.url);
        
        // ➕ 解析自訂名稱並存入資料庫
        const replyPdfNames = parsePdfNames(nameInput ? nameInput.value : "", files.length);

        await updateDoc(doc(db, "tasks", taskId), {
            status: "已完成",
            studentReplyUrls: replyUrls,
            studentReplyPdfNames: replyPdfNames, // ➕ 儲存解答 PDF 自訂名稱
            replyTimestamp: serverTimestamp()
        });

        alert("🎉 作業繳交成功！");
        
        // 成功後直接點擊模式按鈕，重新整理該頁面顯示新視圖
        const selectedModeBtn = document.querySelector('.mode-btn.selected');
        if (selectedModeBtn) selectedModeBtn.click();
    } catch (error) {
        console.error(error);
        alert("繳交失敗，請檢查網路。");
        btn.innerText = "繳交作業";
        btn.disabled = false;
    }
});
            });

        } catch(error) {
            console.error("抓取資料失敗：", error);
            studentTaskList.innerHTML = "<p style='text-align:center; color:#e74c3c;'>載入失敗，請稍後再試。</p>";
        }
    });
});

// ==========================================
// 8. 全域動態按鈕事件監聽器 (事件委派)
// ==========================================
document.body.addEventListener('click', async (e) => {
    if (!e.target || !e.target.classList) return; // 基礎防呆

    // 【老師】刪除任務
    if (e.target.classList.contains('admin-delete-task-btn')) {
        if (!confirm("確定要刪除這筆資料嗎？刪除後無法恢復喔！")) return;
        const taskId = e.target.getAttribute('data-id');
        try {
            e.target.innerText = "刪除中...";
            await deleteDoc(doc(db, "tasks", taskId));
            alert("🗑️ 刪除成功！");
            loadAdminHistory(); 
        } catch (error) {
            console.error(error);
            alert("刪除失敗");
        }
    }

    // 【老師】上傳批改圖片
if (e.target.classList.contains('admin-submit-feedback-btn')) {
    const taskId = e.target.getAttribute('data-id');
    const fileInput = document.getElementById(`feedback-file-${taskId}`);
    const nameInput = document.getElementById(`feedback-pdf-name-${taskId}`); // ➕ 抓取自訂名稱欄位
    const files = fileInput.files;
    
    if (files.length === 0) { alert("請先選擇至少一張批改圖片！"); return; }
    
    try {
        e.target.innerText = "上傳多圖中...";
        e.target.disabled = true;
        const uploadResults = await uploadMultipleFilesToCloudinary(files);
        const feedbackUrls = uploadResults.map(res => res.url);
        
        // ➕ 解析批改 PDF 名稱
        const feedbackPdfNames = parsePdfNames(nameInput ? nameInput.value : "", files.length);
        
        await updateDoc(doc(db, "tasks", taskId), { 
            teacherFeedbackUrls: feedbackUrls,
            teacherFeedbackPdfNames: feedbackPdfNames, // ➕ 儲存自訂名稱
            feedbackTimestamp: serverTimestamp() 
        });
        alert("👩‍🏫 批改送出成功！");
        loadAdminHistory(); 
    } catch (error) {
        console.error(error);
        alert("上傳失敗");
        e.target.innerText = "送出批改";
        e.target.disabled = false;
    }
}

    // 【老師】收回批改圖片
    if (e.target.classList.contains('admin-retract-feedback-btn')) {
    if (!confirm("確定要收回這份批改嗎？")) return;
    const taskId = e.target.getAttribute('data-id');
    try {
        e.target.innerText = "收回中...";
        await updateDoc(doc(db, "tasks", taskId), {
            teacherFeedbackUrl: "",
            teacherFeedbackUrls: [], 
            teacherFeedbackPdfNames: [], // ➕ 清空自訂名稱陣列
            feedbackTimestamp: null  
        });
        alert("🔄 批改已收回，現在可以重新上傳囉！");
        loadAdminHistory(); 
    } catch (error) {
        console.error(error);
        alert("收回失敗");
    }
}

    // 【學生】收回作業
    if (e.target.classList.contains('student-retract-btn')) {
    if (!confirm("確定要收回作業嗎？收回後需重新上傳檔案。")) return;
    const taskId = e.target.getAttribute('data-id');
    try {
        e.target.innerText = "收回中...";
        await updateDoc(doc(db, "tasks", taskId), {
            status: "未完成",
            studentReplyUrls: [], 
            studentReplyPdfNames: [], // ➕ 清空自訂名稱陣列
            studentReplyUrl: "",  
            replyTimestamp: null
        });
        alert("🔄 作業已收回！");
        document.getElementById('student-task-list').innerHTML = "<p style='text-align:center; color:#27ae60;'>已成功收回，請重新點擊上方的「學校進度」或「學測複習」來重新載入題目。</p>";
    } catch (error) {
        console.error(error);
        alert("收回失敗，請檢查網路連線。");
        e.target.innerText = "🔄 傳錯了？點此收回作業";
    }
}
    
    // 【學生】強制下載 PDF
    if (e.target.classList.contains('student-download-pdf-btn')) {
        const fileUrl = e.target.getAttribute('data-url');
        const fileName = e.target.getAttribute('data-filename'); 
        const originalText = e.target.innerText;

        try {
            e.target.innerText = "⏳ 下載打包中...";
            e.target.disabled = true;

            const response = await fetch(fileUrl);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = fileName; 
            document.body.appendChild(a);
            a.click(); 
            
            document.body.removeChild(a);
            URL.revokeObjectURL(blobUrl);

            e.target.innerText = "✅ 下載完成";
            setTimeout(() => {
                e.target.innerText = originalText;
                e.target.disabled = false;
            }, 2000);

        } catch (error) {
            console.error("下載失敗：", error);
            alert("下載失敗，請檢查網路連線，或改用左側的「線上觀看」按鈕。");
            e.target.innerText = originalText;
            e.target.disabled = false;
        }
    }
    if (e.target.classList.contains('student-append-reply-btn')) {
    const taskId = e.target.getAttribute('data-id');
    const fileInput = document.getElementById(`append-reply-file-${taskId}`);
    const nameInput = document.getElementById(`append-reply-pdf-name-${taskId}`);
    const files = fileInput.files;
    if (files.length === 0) { alert("請先選擇至少一張補充解答檔案！"); return; }

    try {
        e.target.innerText = "追加上傳中...";
        e.target.disabled = true;

        const uploadResults = await uploadMultipleFilesToCloudinary(files);
        const newUrls = uploadResults.map(res => res.url);
        const newPdfNames = parsePdfNames(nameInput ? nameInput.value : "", files.length);

        // 讀取目前任務 document，進行陣列合併
        const taskRef = doc(db, "tasks", taskId);
        const taskDoc = await getDoc(taskRef);
        if (taskDoc.exists()) {
            const data = taskDoc.data();
            const existingUrls = data.studentReplyUrls || [];
            const existingNames = data.studentReplyPdfNames || [];

            const updatedUrls = [...existingUrls, ...newUrls];
            const updatedNames = [...existingNames, ...newPdfNames];

            await updateDoc(taskRef, {
                studentReplyUrls: updatedUrls,
                studentReplyPdfNames: updatedNames,
                replyTimestamp: serverTimestamp() // 更新繳交時間戳記，連動 Dashboard 排序
            });

            alert("🎉 補充解答追加上傳成功！");
            
            // 重新整理畫面
            const selectedModeBtn = document.querySelector('.mode-btn.selected');
            if (selectedModeBtn) selectedModeBtn.click();
        }
    } catch (error) {
        console.error(error);
        alert("追加上傳失敗，請檢查網路。");
    } finally {
        e.target.innerText = "送出補充解答";
        e.target.disabled = false;
    }
}

// ==========================================
// ➕ 新增：【老師】補充批改上傳事件
// ==========================================
if (e.target.classList.contains('admin-append-feedback-btn')) {
    const taskId = e.target.getAttribute('data-id');
    const fileInput = document.getElementById(`append-feedback-file-${taskId}`);
    const nameInput = document.getElementById(`append-feedback-pdf-name-${taskId}`);
    const files = fileInput.files;
    if (files.length === 0) { alert("請先選擇至少一張補充批改檔案！"); return; }

    try {
        e.target.innerText = "追加批改中...";
        e.target.disabled = true;

        const uploadResults = await uploadMultipleFilesToCloudinary(files);
        const newUrls = uploadResults.map(res => res.url);
        const newPdfNames = parsePdfNames(nameInput ? nameInput.value : "", files.length);

        // 讀取目前任務 document，進行陣列合併
        const taskRef = doc(db, "tasks", taskId);
        const taskDoc = await getDoc(taskRef);
        if (taskDoc.exists()) {
            const data = taskDoc.data();
            const existingUrls = data.teacherFeedbackUrls || [];
            const existingNames = data.teacherFeedbackPdfNames || [];

            const updatedUrls = [...existingUrls, ...newUrls];
            const updatedNames = [...existingNames, ...newPdfNames];

            await updateDoc(taskRef, {
                teacherFeedbackUrls: updatedUrls,
                teacherFeedbackPdfNames: updatedNames,
                feedbackTimestamp: serverTimestamp() // 連動學生的 Dashboard 最新批改排序
            });

            alert("👩‍🏫 補充批改追加成功！");
            loadAdminHistory(); // 重新整理老師後台歷史
        }
    } catch (error) {
        console.error(error);
        alert("追加批改失敗，請檢查網路。");
    } finally {
        e.target.innerText = "送出補充批改";
        e.target.disabled = false;
    }
}
});

// ==========================================
// 9. 開發者外掛：模擬學生視角切換
// ==========================================
const simulateStudentBtn = document.getElementById('simulate-student-btn');
const exitSimulationBtn = document.getElementById('exit-simulation-btn');

if (simulateStudentBtn && exitSimulationBtn) {
    // 進入模擬模式
    simulateStudentBtn.addEventListener('click', () => {
        if (!adminSelectedStudent) {
            alert("請先選擇一位學生！");
            return;
        }
    
    // 1. 暫時將全域狀態切換為學生
    isAdmin = false;
    currentLoggedInStudent = adminSelectedStudent;
    
    // 2. 切換 UI 面板
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('student-panel').style.display = 'block';
    exitSimulationBtn.style.display = 'block'; 
    
    // 3. 更新學生畫面文字
    document.getElementById('section-title').innerText = `👀 模擬視角：${currentLoggedInStudent} 的主頁`;
    document.getElementById('section-desc').innerText = "請透過左上角選單 (☰) 切換「講義」或「練習題」來查看科目。";
    
    // 4. 重置畫面準備 (🌟 修正：進入首頁時應隱藏科目按鈕)
    document.getElementById('subject-area').style.display = 'none'; // 🔴 這裡原本是 block，請改成 none
    document.getElementById('mode-area').style.display = 'none';
    document.getElementById('student-task-list').innerHTML = '';
    
    // 5. 顯示學生專屬儀表板與進度表
    if(document.getElementById('student-dashboard')) {
        document.getElementById('student-dashboard').style.display = 'block';
        if(typeof loadStudentDashboard === "function") loadStudentDashboard();
    }
    
    if(document.getElementById('weekly-progress-area')) {
        document.getElementById('weekly-progress-area').style.display = 'block';
        if(typeof loadWeeklyProgress === "function") loadWeeklyProgress();
    }
});

    // 結束模擬，退回老師模式
    exitSimulationBtn.addEventListener('click', () => {
        // 1. 恢復老師身分狀態
        isAdmin = true;
        currentLoggedInStudent = "";
        
        // 2. 切換 UI 面板
        document.getElementById('student-panel').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'block';
        exitSimulationBtn.style.display = 'none'; // 隱藏返回按鈕
        
        // 3. 重新載入老師原先的歷史紀錄畫面
        loadAdminHistory();
    });
}

// ==========================================
// 10. 學生端：即時標題搜尋引擎
// ==========================================
const taskSearchInput = document.getElementById('task-search-input');
if(taskSearchInput) {
    taskSearchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('#student-task-list .task-item-card');
        
        cards.forEach(card => {
            const summaryElement = card.querySelector('.task-summary');
            if (summaryElement) {
                const titleText = summaryElement.innerText.toLowerCase();
                if (titleText.includes(keyword)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            }
        });
    });
}

// ==========================================
// 11. 讀取並解析 Google Sheets (CSV) 本週進度
// ==========================================
async function loadWeeklyProgress() {
    const container = document.getElementById('weekly-progress-content');
    if (!container) return;

    container.innerHTML = "<p style='color: #7f8c8d; text-align: center;'>🔄 正在從雲端抓取最新進度，請稍候...</p>";

    try {
        const response = await fetch(GOOGLE_SHEET_CSV_URL);
        if (!response.ok) throw new Error("網路回應異常");
        
        const csvText = await response.text();
        
        const rows = csvText.split('\n').map(row => {
            const regex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/; 
            return row.split(regex).map(e => e.replace(/^"|"$/g, "").trim());
        });

        const headers = rows.shift(); 
        let pendingTasks = [];
        let completedTasks = [];

        // 依據對象過濾，並依據第五欄(索引 4)的狀態進行分流
        rows.forEach(task => {
            if (task.length < 3) return; // 避開空白行
            const targetStudent = task[0];
            if (targetStudent === "全體" || targetStudent === currentLoggedInStudent) {
                const status = (task[5] || "").trim();
                if (status === "已完成") {
                    completedTasks.push(task);
                } else {
                    pendingTasks.push(task);
                }
            }
        });

        if (pendingTasks.length === 0 && completedTasks.length === 0) {
            container.innerHTML = `<p style="color: #27ae60; font-weight: bold; text-align: center;">🎉 本週目前沒有特別指派的任務喔！</p>`;
            return;
        }

        // 產生任務卡片的輔助函式
        const renderTaskCard = (task, isCompleted) => {
            const dateStr = task[1] || "";
            const subject = task[2] || "一般";
            const content = task[3] || "";
            const noteText = task[4] || "";
            
            // 根據是否完成切換樣式色彩
            const borderColor = isCompleted ? '#bdc3c7' : '#3498db';
            const bgColor = isCompleted ? '#f8f9fa' : '#fafbfc';
            const textColor = isCompleted ? '#7f8c8d' : '#2c3e50';
            const textDecoration = isCompleted ? 'line-through' : 'none';
            const badgeBg = isCompleted ? '#95a5a6' : '#34495e';
            
            const noteHTML = noteText ? `<p style="font-size: 13px; color: ${isCompleted ? '#7f8c8d' : '#e67e22'}; background: ${isCompleted ? '#f0f3f4' : '#fff3cd'}; padding: 5px 10px; border-radius: 6px; margin: 8px 0 0 0; display: inline-block;">💡 備註：${noteText}</p>` : "";
            const dateHTML = dateStr ? `<span style="font-size: 12px; color: ${isCompleted ? '#bdc3c7' : '#e74c3c'}; font-weight: bold; margin-left: auto;">🗓️ ${dateStr}</span>` : "";
            
            return `
                <div style="border: 1px solid #e0e0e0; border-left: 4px solid ${borderColor}; padding: 15px; border-radius: 8px; background: ${bgColor}; margin-bottom: 12px; opacity: ${isCompleted ? '0.85' : '1'};">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px;">
                        <span style="background: ${badgeBg}; color: #fff; font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: bold;">${subject}</span>
                        ${isCompleted ? '<span style="font-size: 12px;">✅</span>' : ''}
                        ${dateHTML}
                    </div>
                    <div style="font-size: 15px; color: ${textColor}; font-weight: bold; line-height: 1.5; text-decoration: ${textDecoration};">${content}</div>
                    ${noteHTML}
                </div>
            `;
        };

        let html = "";

        // 區塊 A：未完成任務
        if (pendingTasks.length > 0) {
            html += `<h4 style="margin: 0 0 10px 0; color: #e74c3c; font-size: 14px;">🎯 待完成目標：</h4>`;
            pendingTasks.forEach(task => html += renderTaskCard(task, false));
        } else {
            html += `<p style="color: #27ae60; font-weight: bold; margin-bottom: 15px;">🎉 太棒了！本週的待辦目標已全數達成！</p>`;
        }

        // 區塊 B：已完成任務
        if (completedTasks.length > 0) {
            html += `<div style="border-top: 1px dashed #ccc; padding-top: 15px; margin-top: 5px;">`;
            html += `<h4 style="margin: 0 0 10px 0; color: #27ae60; font-size: 14px;">✅ 已完成進度：</h4>`;
            completedTasks.forEach(task => html += renderTaskCard(task, true));
            html += `</div>`;
        }

        container.innerHTML = html;

    } catch (error) {
        console.error("抓取 CSV 失敗：", error);
        container.innerHTML = `<p style="color: #e74c3c; text-align: center;">讀取失敗，請確認 Google Sheets 是否已發布到網路。</p>`;
    }
}

// ==========================================
// 12. 閃字卡 (Flashcard) 核心邏輯區塊
// ==========================================

// --- [共用] 從 CSV 獲取並解析字卡 ---
async function fetchFlashcardCSV() {
    try {
        const response = await fetch(FLASHCARD_CSV_URL);
        if (!response.ok) throw new Error("字卡讀取失敗");
        const csvText = await response.text();
        
        const rows = csvText.split('\n').map(row => {
            const regex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/; 
            return row.split(regex).map(e => e.replace(/^"|"$/g, "").trim());
        });
        
        rows.shift(); // 移除標題列
        allFlashcardDecks = {}; // 重置
        
        rows.forEach(task => {
            if (task.length < 4) return;
            const targetStudents = task[0]; // 開放學生
            const deckTitle = task[1];      // 字卡組標題
            const front = task[2];          // 正面內容
            const back = task[3];           // 背面內容
            
            if (!allFlashcardDecks[deckTitle]) {
                allFlashcardDecks[deckTitle] = {
                    allowed: targetStudents,
                    cards: []
                };
            }
            allFlashcardDecks[deckTitle].cards.push({ front, back });
        });
        return true;
    } catch (err) {
        console.error(err);
        return false;
    }
}

// --- [學生端] 載入有權限的字卡組 ---
async function loadStudentFlashcardDecks() {
    flashcardDeckList.innerHTML = "<p style='color: #7f8c8d; text-align: center;'>🔄 讀取字卡組中...</p>";
    const success = await fetchFlashcardCSV();
    if (!success) {
        flashcardDeckList.innerHTML = "<p style='color: #e74c3c;'>讀取失敗，請確認 Google Sheet 已發布。</p>";
        return;
    }
    
    let html = "";
    Object.keys(allFlashcardDecks).forEach(title => {
        const allowed = allFlashcardDecks[title].allowed;
        // 檢查權限：如果包含全體、或是包含該學生的名字
        if (allowed.includes("全體") || allowed.includes(currentLoggedInStudent)) {
            html += `<button class="grid-btn student-start-fc-btn" data-title="${title}">📇 ${title}</button>`;
        }
    });
    
    if (html === "") html = "<p style='color: #27ae60; font-weight: bold;'>目前沒有指派給你的字卡測驗喔！</p>";
    flashcardDeckList.innerHTML = html;
    
    // 綁定點擊開始測驗
    document.querySelectorAll('.student-start-fc-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const title = e.target.getAttribute('data-title');
            startFlashcardTest(title);
        });
    });
}

// --- [學生端] 開始測驗 ---
function startFlashcardTest(title) {
    currentDeckTitle = title;
    currentFlashcardDeck = allFlashcardDecks[title].cards;
    currentFlashcardIndex = 0;
    flashcardTestResults = {}; // 清空之前的作答紀錄
    
    currentFlashcardTitle.innerText = `📇 ${title}`;
    flashcardSelectionArea.style.display = 'none';
    flashcardTestArea.style.display = 'block';
    
    renderCurrentFlashcard();
}

// --- [學生端] 渲染單張字卡畫面 ---
function renderCurrentFlashcard() {
    const card = currentFlashcardDeck[currentFlashcardIndex];
    flashcardFrontText.innerText = card.front;
    flashcardBackText.innerText = card.back;
    flashcardInner.classList.remove('is-flipped'); // 預設翻回正面
    
    flashcardProgress.innerText = `${currentFlashcardIndex + 1} / ${currentFlashcardDeck.length}`;
    
    // 恢復按鈕狀態
    document.querySelectorAll('.fc-status-btn').forEach(b => b.classList.remove('selected'));
    if (flashcardTestResults[card.front]) {
        const savedStatus = flashcardTestResults[card.front];
        document.querySelector(`.fc-status-btn[data-status="${savedStatus}"]`).classList.add('selected');
    }
    
    // 檢查上下頁按鈕
    document.getElementById('fc-prev-btn').disabled = (currentFlashcardIndex === 0);
    const isLastCard = (currentFlashcardIndex === currentFlashcardDeck.length - 1);
    
    if (isLastCard) {
        document.getElementById('fc-next-btn').style.display = 'none';
        document.getElementById('fc-finish-btn').style.display = 'block';
    } else {
        document.getElementById('fc-next-btn').style.display = 'block';
        document.getElementById('fc-finish-btn').style.display = 'none';
    }
}

// --- [學生端] 點擊翻轉 ---
flashcardContainer.addEventListener('click', () => {
    flashcardInner.classList.toggle('is-flipped');
});

// --- [學生端] 狀態紀錄 (三色按鈕) ---
document.querySelectorAll('.fc-status-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // 防止事件冒泡點到卡片翻轉
        e.stopPropagation(); 
        const status = e.target.getAttribute('data-status');
        const currentFrontText = currentFlashcardDeck[currentFlashcardIndex].front;
        
        // 儲存狀態
        flashcardTestResults[currentFrontText] = status;
        
        // 切換高亮
        document.querySelectorAll('.fc-status-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
    });
});

// --- [學生端] 上下張邏輯 ---
document.getElementById('fc-prev-btn').addEventListener('click', () => {
    if (currentFlashcardIndex > 0) {
        currentFlashcardIndex--;
        renderCurrentFlashcard();
    }
});
document.getElementById('fc-next-btn').addEventListener('click', () => {
    if (currentFlashcardIndex < currentFlashcardDeck.length - 1) {
        currentFlashcardIndex++;
        renderCurrentFlashcard();
    }
});
// ➕ 支援鍵盤左右鍵翻頁
document.addEventListener('keydown', (e) => {
    if (flashcardTestArea && flashcardTestArea.style.display === 'block') {
        if (e.key === "ArrowLeft" && currentFlashcardIndex > 0) {
            document.getElementById('fc-prev-btn').click();
        } else if (e.key === "ArrowRight" && currentFlashcardIndex < currentFlashcardDeck.length - 1) {
            document.getElementById('fc-next-btn').click();
        } else if (e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault(); // 防止畫面捲動
            flashcardInner.classList.toggle('is-flipped');
        }
    }
});

// --- [學生端] 中斷返回 ---
document.getElementById('fc-exit-btn').addEventListener('click', () => {
    if(confirm("確定要中斷測驗嗎？紀錄將不會被儲存喔！")) {
        flashcardTestArea.style.display = 'none';
        flashcardSelectionArea.style.display = 'block';
    }
});

// --- [學生端] 完成測驗並上傳 ---
document.getElementById('fc-finish-btn').addEventListener('click', async (e) => {
    // 檢查是否每題都回答了
    if (Object.keys(flashcardTestResults).length < currentFlashcardDeck.length) {
        if (!confirm("還有字卡尚未標記狀態喔！確定要提早上傳紀錄嗎？")) return;
    }
    
    try {
        e.target.innerText = "儲存中...";
        e.target.disabled = true;
        
        // 寫入 Firebase (使用姓名_字卡標題為 ID，自動覆蓋舊紀錄)
        const docId = `${currentLoggedInStudent}_${currentDeckTitle}`;
        await setDoc(doc(db, "flashcard_records", docId), {
            student: currentLoggedInStudent,
            deckTitle: currentDeckTitle,
            results: flashcardTestResults,
            lastUpdated: serverTimestamp()
        });
        
        alert("🎉 診斷紀錄已儲存！老師會根據你的狀態幫你製作專屬講義！");
        flashcardTestArea.style.display = 'none';
        flashcardSelectionArea.style.display = 'block';
        
    } catch (err) {
        console.error(err);
        alert("上傳失敗，請檢查網路。");
    } finally {
        e.target.innerText = "💾 完成測驗！上傳診斷紀錄給老師";
        e.target.disabled = false;
    }
});

// --- [老師端] 載入下拉選單 ---
async function loadAdminFlashcardDropdown() {
    await fetchFlashcardCSV();
    adminFlashcardSelect.innerHTML = '<option value="">請選擇要查看的字卡組...</option>';
    Object.keys(allFlashcardDecks).forEach(title => {
        adminFlashcardSelect.innerHTML += `<option value="${title}">${title}</option>`;
    });
}

// --- [老師端] 查看診斷報告 ---
adminFlashcardSelect.addEventListener('change', async (e) => {
    const deckTitle = e.target.value;
    if (!deckTitle) {
        adminFlashcardReportContent.innerHTML = "<p style='color: #7f8c8d; text-align: center;'>請先從上方選擇字卡組以載入學生的診斷紀錄。</p>";
        return;
    }
    
    adminFlashcardReportContent.innerHTML = "<p style='color: #7f8c8d; text-align: center;'>🔄 正在從雲端讀取報告...</p>";
    
    try {
        const docId = `${adminSelectedStudent}_${deckTitle}`;
        const recordDoc = await getDoc(doc(db, "flashcard_records", docId));
        
        if (!recordDoc.exists()) {
            adminFlashcardReportContent.innerHTML = `<p style="color: #e74c3c; font-weight: bold;">🧑‍🎓 ${adminSelectedStudent} 尚未完成【${deckTitle}】的測驗。</p>`;
            return;
        }
        
        const data = recordDoc.data();
        const results = data.results;
        
        let goodArr = [], fairArr = [], poorArr = [];
        for (let word in results) {
            if (results[word] === "精熟") goodArr.push(word);
            else if (results[word] === "不熟") fairArr.push(word);
            else if (results[word] === "完全不會") poorArr.push(word);
        }
        
        const formatList = (arr) => arr.length > 0 ? arr.map(w => `<li>${w}</li>`).join('') : '<li style="color:#bdc3c7;">無</li>';
        const timeStr = data.lastUpdated ? new Date(data.lastUpdated.toMillis()).toLocaleString() : "未知";
        
        // 渲染報告 (特別凸顯不熟與不會的項目，方便老師複製)
        let html = `
            <div style="margin-bottom: 20px; border-bottom: 1px dashed #ccc; padding-bottom: 10px;">
                <h3 style="margin: 0; color: #2c3e50;">🧑‍🎓 ${adminSelectedStudent} 的診斷結果</h3>
                <p style="font-size: 13px; color: #7f8c8d; margin-top: 5px;">最後測驗時間：${timeStr}</p>
            </div>
            
            <div class="fc-report-group" style="border-left-color: #c0392b; background: #fdf2e9;">
                <h4 style="color: #c0392b;">🔴 完全不會 (${poorArr.length})</h4>
                <ul>${formatList(poorArr)}</ul>
            </div>
            
            <div class="fc-report-group" style="border-left-color: #f39c12; background: #fcf3cf;">
                <h4 style="color: #f39c12;">🟡 不熟 (${fairArr.length})</h4>
                <ul>${formatList(fairArr)}</ul>
            </div>
            
            <details style="background: #e8f8f5; border-left: 5px solid #27ae60; padding: 10px 15px; border-radius: 8px; cursor: pointer;">
                <summary style="color: #27ae60; font-weight: bold; outline: none; user-select: none;">
                    🟢 精熟 (${goodArr.length}) - 點擊展開
                </summary>
                <ul style="margin-top: 10px;">${formatList(goodArr)}</ul>
            </details>
        `;
        
        adminFlashcardReportContent.innerHTML = html;
        
    } catch (err) {
        console.error(err);
        adminFlashcardReportContent.innerHTML = "<p style='color: #e74c3c;'>讀取失敗，請檢查網路連線。</p>";
    }
});

// ==========================================
// 13. 基本功道場 (自動出題與批改系統)
// ==========================================

// 🎯 題型產生器物件庫 (隨機產生數字與標準答案)
// ➕ 輔助函式 1：計算最大公因數並回傳最簡分數的「字串」(例如: "3/2", "-5")
function getFractionStr(num, den) {
    if (num === 0) return "0";
    let sign = (num * den < 0) ? "-" : "";
    num = Math.abs(num);
    den = Math.abs(den);
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    let g = gcd(num, den);
    num /= g;
    den /= g;
    return den === 1 ? `${sign}${num}` : `${sign}${num}/${den}`;
}

// ➕ 輔助函式 2：將 "3/2" 轉換為 KaTeX 美觀的分數語法 "\frac{3}{2}"
function toKaTeXFrac(fracStr) {
    if (!fracStr.includes('/')) return fracStr;
    let parts = fracStr.split('/');
    let sign = parts[0].includes('-') ? '-' : '';
    let num = parts[0].replace('-', '');
    return `${sign}\\frac{${num}}{${parts[1]}}`;
}

// ➕ 輔助函式 3：精準解析字串中的 $...$ 並渲染為 KaTeX，保留一般文字
function renderMixedMath(text) {
    if (!text) return "";
    return text.replace(/\$([^\$]+)\$/g, (match, math) => {
        try {
            return katex.renderToString(math, { throwOnError: false });
        } catch (e) {
            return match; // 渲染失敗則保留原樣
        }
    });
}

// ➕ 輔助函式 4：將係數陣列 (高次到常數) 轉為標準多項式字串，例如 [1, -2, 0, 5] -> "x^3 - 2x^2 + 5"
function formatPoly(coeffs) {
    const deg = coeffs.length - 1;
    let str = "";
    coeffs.forEach((c, i) => {
        if (c === 0) return;
        const p = deg - i;
        const absC = Math.abs(c);
        const sign = c > 0 ? (str === "" ? "" : " + ") : (str === "" ? "-" : " - ");
        
        if (p === 0) {
            str += `${sign}${absC}`;
        } else if (p === 1) {
            str += `${sign}${absC === 1 ? "" : absC}x`;
        } else {
            str += `${sign}${absC === 1 ? "" : absC}x^${p}`;
        }
    });
    return str || "0";
}

// ➕ 輔助函式 5：安全計算含分數、根號與 π 的數學算式
function evalMathExpr(str) {
    if (typeof str !== "string") return NaN;
    let s = str.replace(/\s+/g, "").replace(/−/g, "-").replace(/pi/gi, "π");
    if (!s) return NaN;

    // 處理 π 的省略乘號並轉為 Math.PI
    s = s.replace(/(\d|\))(?=π)/g, "$1*");
    s = s.replace(/π(?=\d|\(|√)/g, "π*");
    s = s.replace(/π/g, "Math.PI");

    // 將 √12 轉為 Math.sqrt(12)，將 √(12) 轉為 Math.sqrt(12)
    s = s.replace(/√(\d+(\.\d+)?)/g, "Math.sqrt($1)");
    s = s.replace(/√\(/g, "Math.sqrt(");

    // 補上省略的乘號 (例如 2√5 -> 2*Math.sqrt(5)、2(3) -> 2*(3))
    s = s.replace(/(\d|\))(?=Math\.sqrt|\()/g, "$1*");
    s = s.replace(/(\))(?=\d)/g, "$1*");

    // 白名單安全檢查
    const checkOnly = s.replace(/Math\.sqrt|Math\.PI/g, "");
    if (!/^[0-9+\-*/().]+$/.test(checkOnly)) return NaN;

    try {
        const val = Function('"use strict"; return (' + s + ')')();
        return (typeof val === "number" && isFinite(val)) ? val : NaN;
    } catch {
        return NaN;
    }
}

// ➕ 輔助函式 6：將 h + (num / √N2) 化簡為有理化標準字串 (供顯示解答用)
function formatRootCoord(h, num, N2) {
    if (num === 0) return h.toString();

    // 將 √N2 化簡為 s√m
    let s = 1, m = N2;
    for (let i = 2; i * i <= m; i++) {
        while (m % (i * i) === 0) {
            s *= i;
            m /= (i * i);
        }
    }

    // 若 m === 1，代表開根號為整數，直接回傳分數
    if (m === 1) {
        return getFractionStr(h * s + num, s);
    }

    // 有理化：num / (s√m) = (num * s)√m / N2
    const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);
    let top = num * s;
    let bot = N2;
    const g = gcd(Math.abs(top), bot);
    top /= g;
    bot /= g;

    const sign = top > 0 ? (h === 0 ? "" : "+") : "-";
    const absTop = Math.abs(top);
    const rootPart = `${absTop === 1 ? "" : absTop}√${m}${bot === 1 ? "" : "/" + bot}`;
    return h === 0 ? `${sign}${rootPart}` : `${h}${sign}${rootPart}`;
}

// ➕ 輔助函式 7：將標準答案字串轉為 KaTeX HTML (自動處理分數與根號，保留中文)
function answerToKaTeX(ansStr) {
    if (!ansStr) return "";
    // 若包含中文字 (例如 "上"、"下")，直接回傳純文字
    if (/[\u4e00-\u9fa5]/.test(ansStr)) return ansStr;

    let latex = ansStr
        // 將 "3√5/5"、"√5/5"、"3/2" 等轉為 \frac{分子}{分母}
        .replace(/(\d*√\d+|\d+)\/(\d+)/g, "\\frac{$1}{$2}")
        // 將 "√5" 轉為 \sqrt{5}
        .replace(/√(\d+)/g, "\\sqrt{$1}");

    try {
        return katex.renderToString(latex, { throwOnError: false });
    } catch {
        return ansStr;
    }
}

// ➕ 輔助函式 8：洗牌袋 (類似音樂播放器隨機播放，全部抽完才重新洗牌，且跨輪不連莊)
function createShuffleBag(items) {
    let bag = [];
    let lastPicked = null;

    const refill = () => {
        bag = [...items];
        // Fisher-Yates 洗牌演算法
        for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        // 防止「新一輪第一題 (陣列尾端，因為用 pop 抽)」跟「上一輪最後一題」相同
        if (lastPicked !== null && bag.length > 1 && bag[bag.length - 1] === lastPicked) {
            const swapIdx = Math.floor(Math.random() * (bag.length - 1));
            [bag[bag.length - 1], bag[swapIdx]] = [bag[swapIdx], bag[bag.length - 1]];
        }
    };

    return () => {
        if (bag.length === 0) refill();
        lastPicked = bag.pop();
        return lastPicked;
    };
}

// 建立「角度關係轉換」的洗牌袋 (11 題一輪，絕不重複)
const nextTrigTransform = createShuffleBag([
    { expr: "\\sin(-x)",              ans: "-sin" },
    { expr: "\\cos(-x)",              ans: "cos"  },
    { expr: "\\tan(-x)",              ans: "-tan" },
    { expr: "\\sin(180^\\circ - x)",  ans: "sin"  },
    { expr: "\\cos(180^\\circ - x)",  ans: "-cos" },
    { expr: "\\tan(180^\\circ - x)",  ans: "-tan" },
    { expr: "\\sin(90^\\circ - x)",   ans: "cos"  },
    { expr: "\\cos(90^\\circ - x)",   ans: "sin"  },
    { expr: "\\sin(180^\\circ + x)",  ans: "-sin" },
    { expr: "\\cos(180^\\circ + x)",  ans: "-cos" },
    { expr: "\\tan(180^\\circ + x)",  ans: "tan"  }
]);

// 建立「特殊角函數值」的洗牌袋 (48 題一輪，絕不重複)
const specialTrigTable = {
    30:  { sin: "1/2",   cos: "√3/2",  tan: "√3/3"  },
    45:  { sin: "√2/2",  cos: "√2/2",  tan: "1"     },
    60:  { sin: "√3/2",  cos: "1/2",   tan: "√3"    },
    90:  { sin: "1",     cos: "0",     tan: "無意義" },
    120: { sin: "√3/2",  cos: "-1/2",  tan: "-√3"   },
    135: { sin: "√2/2",  cos: "-√2/2", tan: "-1"    },
    150: { sin: "1/2",   cos: "-√3/2", tan: "-√3/3" },
    180: { sin: "0",     cos: "-1",    tan: "0"     },
    210: { sin: "-1/2",  cos: "-√3/2", tan: "√3/3"  },
    225: { sin: "-√2/2", cos: "-√2/2", tan: "1"     },
    240: { sin: "-√3/2", cos: "-1/2",  tan: "√3"    },
    270: { sin: "-1",    cos: "0",     tan: "無意義" },
    300: { sin: "-√3/2", cos: "1/2",   tan: "-√3"   },
    315: { sin: "-√2/2", cos: "√2/2",  tan: "-1"    },
    330: { sin: "-1/2",  cos: "√3/2",  tan: "-√3/3" },
    360: { sin: "0",     cos: "1",     tan: "0"     }
};

const nextSpecialTrig = createShuffleBag(
    Object.entries(specialTrigTable).flatMap(([deg, vals]) =>
        ["sin", "cos", "tan"].map(fn => ({ deg, fn, ans: vals[fn] }))
    )
);

// 🎯 題型產生器物件庫 (隨機產生數字與標準答案)
const questionGenerators = {
    'linear-equation': () => {
        let x1, y1, x2, y2;
        do {
            x1 = Math.floor(Math.random() * 11) - 5; 
            y1 = Math.floor(Math.random() * 11) - 5;
            x2 = Math.floor(Math.random() * 11) - 5;
            y2 = Math.floor(Math.random() * 11) - 5;
        } while (x1 === x2 && y1 === y2);

        let a = y2 - y1;
        let b = -(x2 - x1);
        let c = -(x1 * a) - (y1 * b);

        const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);
        let g = gcd(gcd(Math.abs(a), Math.abs(b)), Math.abs(c));
        if (g !== 0) { a /= g; b /= g; c /= g; }
        if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }

        return {
            question: `已知直線 $L$ 通過 $(${x1}, ${y1})$ 與 $(${x2}, ${y2})$ 兩點，求 $L$ 的直線一般式。`,
            template: "{} $x$ + {} $y$ + {} $= 0$",
            answer: [a.toString(), b.toString(), c.toString()],
            hint: "若係數為負，請直接在格子輸入負號 (例如: -3)。首項係數請化為正整數。"
        };
    },
    'quadratic-find-vertex': () => {
        let a = Math.floor(Math.random() * 6) - 3;
        if (a >= 0) a++; 
        let b = Math.floor(Math.random() * 11) - 5; 
        let c = Math.floor(Math.random() * 11) - 5; 

        let hStr = getFractionStr(-b, 2 * a);
        let kStr = getFractionStr(4 * a * c - b * b, 4 * a);

        let qStr = "";
        if (a === 1) qStr += "x^2"; else if (a === -1) qStr += "-x^2"; else qStr += `${a}x^2`;
        if (b !== 0) {
            if (b > 0) qStr += ` + ${b === 1 ? 'x' : b + 'x'}`;
            else qStr += ` - ${Math.abs(b) === 1 ? 'x' : Math.abs(b) + 'x'}`;
        }
        if (c !== 0) {
            if (c > 0) qStr += ` + ${c}`; else qStr += ` - ${Math.abs(c)}`;
        }
        if (b === 0 && c === 0 && Math.abs(a) !== 1) qStr = `${a}x^2`;

        return {
            question: `已知二次函數 $f(x) = ${qStr}$，請回答其圖形的開口方向與對稱點座標。`,
            template: "開口向 {} ，對稱點 ( {}, {} )",
            answer: [a > 0 ? "上" : "下", hStr, kStr],
            hint: "若為分數請用 / 表示 (例如: 1/2)。開口請填「上」或「下」。"
        };
    },
    'quadratic-build': () => {
        let a = Math.floor(Math.random() * 6) - 3;
        if (a >= 0) a++; 
        let b = Math.floor(Math.random() * 11) - 5;
        let c = Math.floor(Math.random() * 11) - 5;

        let hStr = getFractionStr(-b, 2 * a);
        let kStr = getFractionStr(4 * a * c - b * b, 4 * a);

        let direction = a > 0 ? "上" : "下";
        let shapeStr = Math.abs(a) === 1 ? "x^2" : `${Math.abs(a)}x^2`;

        return {
            question: `已知二次函數圖形開口向${direction}，平移後可與 $y = ${shapeStr}$ 疊合。若其對稱點為 $(${toKaTeXFrac(hStr)}, ${toKaTeXFrac(kStr)})$，將此函數展開為 $f(x) = ax^2 + bx + c$。`,
            template: "$a=$ {}, $b=$ {}, $c=$ {}",
            answer: [a.toString(), b.toString(), c.toString()],
            hint: "請依序填入 a, b, c 的數值。"
        };
    },
    'abs-inequality': () => {
        let den = Math.floor(Math.random() * 3) + 1; 
        let centerNum = Math.floor(Math.random() * 15) - 7;
        let radiusNum = Math.floor(Math.random() * 10) + 1; 
        
        let MStr = getFractionStr(centerNum - radiusNum, den);
        let NStr = getFractionStr(centerNum + radiusNum, den);

        let centerStr = getFractionStr(centerNum, den);
        let centerKaTeX = centerNum > 0 ? `- ${toKaTeXFrac(centerStr)}` : (centerNum < 0 ? `+ ${toKaTeXFrac(centerStr.replace('-', ''))}` : "");
        let radiusKaTeX = toKaTeXFrac(getFractionStr(radiusNum, den));

        return {
            question: `解不等式：$\\left| x ${centerKaTeX} \\right| \\le ${radiusKaTeX}$`,
            template: "下界 {} $\\le x \\le$ 上界 {}",
            answer: [MStr, NStr],
            hint: "請填寫 x 的範圍，分數請用 / (例如: -1/2)。"
        };
    },
    'am-gm-inequality': () => {
        const a = Math.floor(Math.random() * 5) + 1;
        const b = Math.floor(Math.random() * 5) + 1;
        const k = Math.floor(Math.random() * 3) + 1;
        const V = a * b * k; 
        const c = (V / a) * (V / b); 

        return {
            question: `已知 $x > 0, y > 0$ 且 $xy = ${c}$，求 $${a === 1 ? 'x' : a+'x'} + ${b === 1 ? 'y' : b+'y'}$ 的最小值。`,
            template: "最小值 = {}",
            answer: [(2 * V).toString()],
            hint: "請直接輸入最小值的整數。"
        };
    },
    // 6. 多項式求餘式 (隨機出題：因式分解一次餘式 / 長除法一次餘式 / 假設餘式法二次餘式 / 泰勒展開一次餘式)
    'polynomial-remainder': () => {
        const subType = Math.floor(Math.random() * 4); // 0, 1, 2, 3 隨機抽一種題型

        // 【題型 A】已知 f(α)=r1, f(β)=r2，求除以展開二次式的餘式 ax + b
        if (subType === 0) {
            let alpha, beta;
            do {
                alpha = Math.floor(Math.random() * 9) - 4; // -4 ~ 4
                beta = Math.floor(Math.random() * 9) - 4;
            } while (alpha === beta || Math.abs(alpha - beta) > 4);

            const r1 = Math.floor(Math.random() * 17) - 8;
            const r2 = Math.floor(Math.random() * 17) - 8;

            const den = alpha - beta;
            const aStr = getFractionStr(r1 - r2, den);
            const bStr = getFractionStr(r2 * alpha - r1 * beta, den);

            const div1 = formatPoly([1, -alpha]);
            const div2 = formatPoly([1, -beta]);
            const quadDiv = formatPoly([1, -(alpha + beta), alpha * beta]);

            return {
                question: `已知多項式 $f(x)$ 除以 $${div1}$ 的餘式為 $${r1}$，除以 $${div2}$ 的餘式為 $${r2}$，求 $f(x)$ 除以 $${quadDiv}$ 的餘式。`,
                template: "餘式 = {} $x$ + {}",
                answer: [aStr, bStr],
                hint: "若係數為 0 請填 0，負數請直接填負號，分數請化為最簡並用 / 表示 (例如: -3/2)。"
            };
        }

        // 【題型 B】給定三次多項式，除以二次式 (dx^2 + px + q) 求一次餘式 ax + b
        if (subType === 1) {
            const A = Math.floor(Math.random() * 4) + 1;
            const B = Math.floor(Math.random() * 11) - 5;
            const C = Math.floor(Math.random() * 11) - 5;
            const D = Math.floor(Math.random() * 11) - 5;

            const d = Math.floor(Math.random() * 2) + 1;
            let p, q;
            do {
                p = Math.floor(Math.random() * 7) - 3;
                q = Math.floor(Math.random() * 7) - 3;
            } while (p === 0 && q === 0);

            const den = d * d;
            const aNum = (C * d - A * q) * d - (B * d - A * p) * p;
            const bNum = D * d * d - (B * d - A * p) * q;

            const aStr = getFractionStr(aNum, den);
            const bStr = getFractionStr(bNum, den);

            const polyStr = formatPoly([A, B, C, D]);
            const divStr = formatPoly([d, p, q]);

            return {
                question: `已知多項式 $f(x) = ${polyStr}$，求 $f(x)$ 除以 $${divStr}$ 的餘式。`,
                template: "餘式 = {} $x$ + {}",
                answer: [aStr, bStr],
                hint: "請用長除法或降次法求解。若係數為 0 請填 0，分數請化為最簡並用 / 表示。"
            };
        }

        // 【題型 C】假設餘式法：除以二次式餘 mx+n，除以一次式餘 r，求除以三次乘積的二次餘式 ax^2 + bx + c
        if (subType === 2) {
            let p, q, k, D;
            do {
                p = Math.floor(Math.random() * 5) - 2;
                q = Math.floor(Math.random() * 5) - 2;
                k = Math.floor(Math.random() * 5) - 2;
                D = k * k + p * k + q;
            } while (D === 0 || Math.abs(D) > 4 || (p === 0 && q === 0));

            let m = Math.floor(Math.random() * 7) - 3;
            if (m === 0) m = 2;
            const n = Math.floor(Math.random() * 9) - 4;

            let r;
            do {
                r = Math.floor(Math.random() * 17) - 8;
            } while (r === m * k + n);

            const tNum = r - (m * k + n);
            const aStr = getFractionStr(tNum, D);
            const bStr = getFractionStr(tNum * p + m * D, D);
            const cStr = getFractionStr(tNum * q + n * D, D);

            const quadStr = formatPoly([1, p, q]);
            const rem1Str = formatPoly([m, n]);
            const linStr = formatPoly([1, -k]);

            return {
                question: `已知多項式 $f(x)$ 除以 $${quadStr}$ 的餘式為 $${rem1Str}$，且除以 $${linStr}$ 的餘式為 $${r}$，求 $f(x)$ 除以 $(${quadStr})(${linStr})$ 的餘式。`,
                template: "餘式 = {} $x^2$ + {} $x$ + {}",
                answer: [aStr, bStr, cStr],
                hint: "提示：可設餘式為 a(二次除式) + (一次餘式)。若係數為 0 請填 0，分數請用 / 表示。"
            };
        }

        // 【題型 D】泰勒展開型：給定四次多項式 f(x)，求除以 (x - k)^2 的一次餘式 ax + b
        const A = Math.floor(Math.random() * 2) + 1;     // 1 ~ 2 (避免高次計算數字過大)
        const B = Math.floor(Math.random() * 9) - 4;     // -4 ~ 4
        const C = Math.floor(Math.random() * 9) - 4;
        const D = Math.floor(Math.random() * 9) - 4;
        const E = Math.floor(Math.random() * 9) - 4;

        const kPool = [-2, -1, 1, 2];
        const k = kPool[Math.floor(Math.random() * kPool.length)];

        // 餘式 R(x) = f'(k)(x - k) + f(k) = f'(k)x + (f(k) - k * f'(k))
        const fk = A * Math.pow(k, 4) + B * Math.pow(k, 3) + C * Math.pow(k, 2) + D * k + E;
        const fPrimeK = 4 * A * Math.pow(k, 3) + 3 * B * Math.pow(k, 2) + 2 * C * k + D;

        const a = fPrimeK;
        const b = fk - k * fPrimeK;

        const polyStr = formatPoly([A, B, C, D, E]);
        const linStr = formatPoly([1, -k]);

        return {
            question: `已知多項式 $f(x) = ${polyStr}$，求 $f(x)$ 除以 $(${linStr})^2$ 的餘式。`,
            template: "餘式 = {} $x$ + {}",
            answer: [a.toString(), b.toString()],
            hint: "提示：可用連續綜合除法求餘式，並化簡為 ax + b 形式。若係數為 0 請填 0。"
        };
    },
    // 7. 三次函數：給一般式，求對稱點 (h, k) 與 6 種函數形狀
    'cubic-function': () => {
        // 先隨機抽 6 種形狀之一，確保 p = 0 也有均等出現機率
        const shapes = [
            { key: 'a+_p+', aSign: 1,  pSign: 1  },
            { key: 'a+_p0', aSign: 1,  pSign: 0  },
            { key: 'a+_p-', aSign: 1,  pSign: -1 },
            { key: 'a-_p-', aSign: -1, pSign: -1 },
            { key: 'a-_p0', aSign: -1, pSign: 0  },
            { key: 'a-_p+', aSign: -1, pSign: 1  }
        ];
        const picked = shapes[Math.floor(Math.random() * shapes.length)];

        // 從標準式 f(x) = a(x - h)^3 + p(x - h) + k 反推整數係數一般式
        const a = picked.aSign * (Math.floor(Math.random() * 2) + 1); // ±1 或 ±2
        const h = Math.floor(Math.random() * 7) - 3;                  // -3 ~ 3
        const k = Math.floor(Math.random() * 11) - 5;                 // -5 ~ 5
        const pMag = Math.floor(Math.random() * 5) + 1;               // 1 ~ 5
        const p = picked.pSign * pMag;

        // 展開為 ax^3 + bx^2 + cx + d
        const b = -3 * a * h;
        const c = 3 * a * h * h + p;
        const d = -a * h * h * h - p * h + k;

        const polyStr = formatPoly([a, b, c, d]);

        const choices = [
            {
                value: 'a+_p+',
                label: '嚴格遞增 (無水平切線)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><path d="M 14 50 C 26 42, 32 34, 40 28 C 48 22, 54 14, 66 6" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            },
            {
                value: 'a+_p0',
                label: '嚴格遞增 (有水平切線)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><line x1="22" y1="28" x2="58" y2="28" stroke="#95a5a6" stroke-width="1.5" stroke-dasharray="3,3"/><path d="M 14 50 C 22 30, 30 28, 40 28 C 50 28, 58 26, 66 6" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            },
            {
                value: 'a+_p-',
                label: '先增後減再增 (有極值)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><path d="M 10 50 C 20 8, 30 10, 40 28 C 50 46, 60 48, 70 6" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            },
            {
                value: 'a-_p-',
                label: '嚴格遞減 (無水平切線)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><path d="M 14 6 C 26 14, 32 22, 40 28 C 48 34, 54 42, 66 50" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            },
            {
                value: 'a-_p0',
                label: '嚴格遞減 (有水平切線)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><line x1="22" y1="28" x2="58" y2="28" stroke="#95a5a6" stroke-width="1.5" stroke-dasharray="3,3"/><path d="M 14 6 C 22 26, 30 28, 40 28 C 50 28, 58 30, 66 50" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            },
            {
                value: 'a-_p+',
                label: '先減後增再減 (有極值)',
                svg: `<svg width="80" height="56" viewBox="0 0 80 56"><path d="M 10 6 C 20 48, 30 46, 40 28 C 50 10, 60 8, 70 50" fill="none" stroke="#2c3e50" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#e74c3c"/></svg>`
            }
        ];

        return {
            question: `已知三次函數 $f(x) = ${polyStr}$，請回答其對稱點座標，並選出正確的函數圖形形狀。`,
            template: "對稱點 ( {}, {} )",
            answer: [h.toString(), k.toString()],
            choices: choices,
            choiceAnswer: picked.key,
            hint: "請先化為標準式 a(x-h)³ + p(x-h) + k，再依 a 與 p 的正負選出圖形。"
        };
    },
    // 8. 圓與直線：求圓上與直線相距最近或最遠的點座標及距離 (涵蓋相離/相切/相割)
    'circle-line-extrema': () => {
        const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);

        let a = Math.floor(Math.random() * 5) + 1;
        let b = (Math.floor(Math.random() * 5) + 1) * (Math.random() < 0.5 ? 1 : -1);
        const g = gcd(a, Math.abs(b));
        a /= g;
        b /= g;

        const h = Math.floor(Math.random() * 9) - 4;
        const k = Math.floor(Math.random() * 9) - 4;
        const r = Math.floor(Math.random() * 5) + 1;
        const N2 = a * a + b * b;

        let c, S;
        do {
            c = Math.floor(Math.random() * 31) - 15;
            S = a * h + b * k + c;
        } while (S === 0);

        const sgnS = S > 0 ? 1 : -1;
        const isIntersecting = (S * S) < (r * r * N2);

        const isClosest = isIntersecting ? false : (Math.random() < 0.5);
        const targetText = isClosest ? "最近" : "最遠";

        const dir = isClosest ? -sgnS : sgnS;
        const ansX = formatRootCoord(h, dir * r * a, N2);
        const ansY = formatRootCoord(k, dir * r * b, N2);

        // ➕ 新增：計算最近距離 (d - r) 或最遠距離 (d + r)
        const ansDist = formatRootCoord(isClosest ? -r : r, Math.abs(S), N2);

        const xPart = h === 0 ? "x^2" : (h > 0 ? `(x - ${h})^2` : `(x + ${Math.abs(h)})^2`);
        const yPart = k === 0 ? "y^2" : (k > 0 ? `(y - ${k})^2` : `(y + ${Math.abs(k)})^2`);
        const circleStr = `${xPart} + ${yPart} = ${r * r}`;

        const aPart = a === 1 ? "x" : `${a}x`;
        const bPart = b === 1 ? "+ y" : (b === -1 ? "- y" : (b > 0 ? `+ ${b}y` : `- ${Math.abs(b)}y`));
        const cPart = c > 0 ? ` + ${c}` : (c < 0 ? ` - ${Math.abs(c)}` : "");
        const lineStr = `${aPart} ${bPart}${cPart} = 0`;

        return {
            question: `已知圓 $C: ${circleStr}$ 與直線 $L: ${lineStr}$，求圓 $C$ 上與直線 $L$ 距離<strong>${targetText}</strong>的點座標，以及該<strong>${targetText}距離</strong>。`,
            template: "點座標 ( {}, {} ) ，距離 = {}",
            answer: [ansX, ansY, ansDist],
            hint: "可用下方虛擬鍵盤輸入根號與分數 (例如: 2+3√5/5 或 3√5/5-2 皆可，相切最近距離為 0)。"
        };
    },
    // 9. 平面：點到直線的距離
    'point-to-line-dist': () => {
        const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);

        // 隨機產生斜直線係數 a, b (互質整數)
        let a = Math.floor(Math.random() * 6) + 1;                                    // 1 ~ 6
        let b = (Math.floor(Math.random() * 6) + 1) * (Math.random() < 0.5 ? 1 : -1); // ±1 ~ ±6
        const g = gcd(a, Math.abs(b));
        a /= g;
        b /= g;

        const c = Math.floor(Math.random() * 21) - 10; // -10 ~ 10

        // 隨機產生點 P(x0, y0)，避開點剛好在直線上 (距離為 0)
        let x0, y0, S;
        do {
            x0 = Math.floor(Math.random() * 11) - 5; // -5 ~ 5
            y0 = Math.floor(Math.random() * 11) - 5;
            S = a * x0 + b * y0 + c;
        } while (S === 0);

        const N2 = a * a + b * b;
        const ansStr = formatRootCoord(0, Math.abs(S), N2);

        // 排版直線一般式
        const aPart = a === 1 ? "x" : `${a}x`;
        const bPart = b === 1 ? "+ y" : (b === -1 ? "- y" : (b > 0 ? `+ ${b}y` : `- ${Math.abs(b)}y`));
        const cPart = c > 0 ? ` + ${c}` : (c < 0 ? ` - ${Math.abs(c)}` : "");
        const lineStr = `${aPart} ${bPart}${cPart} = 0`;

        return {
            question: `求點 $P(${x0}, ${y0})$ 到直線 $L: ${lineStr}$ 的距離。`,
            template: "距離 $d =$ {}",
            answer: [ansStr],
            hint: "可用下方虛擬鍵盤輸入根號與分數 (例如: 6√5/5 或 6/√5 皆可)。"
        };
    },
    // 10. 二項式定理：5~15 次展開式求指定次方項係數
    'binomial-theorem': () => {
        const nCr = (n, r) => {
            if (r < 0 || r > n) return 0;
            r = Math.min(r, n - r);
            let res = 1;
            for (let i = 1; i <= r; i++) {
                res = (res * (n - i + 1)) / i;
            }
            return Math.round(res);
        };

        const n = Math.floor(Math.random() * 11) + 5; // 5 ~ 15 次
        let a, b, k, ans;

        if (n <= 7) {
            // 5~7 次：a, b 可同時不為 1，並控制最終係數在手算合理範圍內
            const aPool = [1, 2, 3];
            const bPool = [-3, -2, -1, 1, 2, 3];
            do {
                a = aPool[Math.floor(Math.random() * aPool.length)];
                b = bPool[Math.floor(Math.random() * bPool.length)];
                k = Math.floor(Math.random() * (n - 1)) + 1; // 1 ~ n-1
                ans = nCr(n, k) * Math.pow(a, k) * Math.pow(b, n - k);
            } while (Math.abs(ans) > 10000);
        } else {
            // 8~15 次：固定其中一項係數為 ±1，避免高次方數字爆炸
            if (Math.random() < 0.5) {
                a = [2, 3][Math.floor(Math.random() * 2)];
                b = Math.random() < 0.5 ? 1 : -1;
                k = Math.floor(Math.random() * 3) + 1; // 1 ~ 3
            } else {
                a = 1;
                b = [-3, -2, 2, 3][Math.floor(Math.random() * 4)];
                const r = Math.floor(Math.random() * 3) + 1; // b 的次方為 1 ~ 3
                k = n - r;
            }
            ans = nCr(n, k) * Math.pow(a, k) * Math.pow(b, n - k);
        }

        const aStr = a === 1 ? "x" : `${a}x`;
        const bStr = b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
        const kStr = k === 1 ? "x" : `x^{${k}}`;

        return {
            question: `求 $(${aStr} ${bStr})^{${n}}$ 展開式中 $${kStr}$ 項的係數。`,
            template: `$${kStr}$ 項係數 = {}`,
            answer: [ans.toString()],
            hint: "請直接輸入整數係數，若為負數請加上負號 (例如: -420)。"
        };
    },
    // 11. 三角：最小正同界角 (正負整數角)
    'coterminal-angle': () => {
        const ans = Math.floor(Math.random() * 359) + 1; // 1 ~ 359 (避開 0 與 360 爭議)
        const kPool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
        const k = kPool[Math.floor(Math.random() * kPool.length)];
        const theta = ans + 360 * k;

        return {
            question: `求 $${theta}^\\circ$ 的最小正同界角。`,
            template: "最小正同界角 = {} °",
            answer: [ans.toString()],
            hint: "請輸入 1 到 359 之間的整數（不需輸入度數符號）。"
        };
    },
    // 12. 三角：特殊角 (30° ~ 360°) sin, cos, tan 函數值 (洗牌袋亂序流轉)
    'special-trig-values': () => {
        const { deg, fn, ans } = nextSpecialTrig();

        return {
            question: `求 $\\${fn} ${deg}^\\circ$ 的值。`,
            template: `$\\${fn} ${deg}^\\circ =$ {}`,
            answer: [ans],
            hint: "可用下方虛擬鍵盤輸入根號與分數 (例如: -√3/2)。若該函數值不存在，請直接輸入「無意義」。"
        };
    },
    // 13. 三角：特殊角度關係轉換 (洗牌袋亂序流轉)
    'trig-angle-transform': () => {
        const picked = nextTrigTransform(); // 從洗牌袋抽下一題

        const renderMathBtn = (latex) =>
            `<span style="font-size: 20px; padding: 6px 0;">${katex.renderToString(latex, { throwOnError: false })}</span>`;

        const choices = [
            { value: "sin",  label: "", svg: renderMathBtn("\\sin x")  },
            { value: "-sin", label: "", svg: renderMathBtn("-\\sin x") },
            { value: "cos",  label: "", svg: renderMathBtn("\\cos x")  },
            { value: "-cos", label: "", svg: renderMathBtn("-\\cos x") },
            { value: "tan",  label: "", svg: renderMathBtn("\\tan x")  },
            { value: "-tan", label: "", svg: renderMathBtn("-\\tan x") }
        ];

        return {
            question: `請將 $${picked.expr}$ 化簡為以 $x$ 表示的三角函數。`,
            template: "",
            answer: [],
            choices: choices,
            choiceAnswer: picked.ans,
            hint: "提示：可利用單位圓的對稱性（對 x 軸、y 軸、y=x 鏡射或旋轉 180°）判斷正負與函數名稱。"
        };
    },
    // 14. 三角：正餘弦疊合 (弧度制，隨機要求疊合為 R sin(x + θ) 或 R cos(x + θ))
    'trig-superposition': () => {
        const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);

        // 將度數轉為最簡 π 分數字串 (例如 150 -> "5π/6")
        const degToPiStr = (deg) => {
            if (deg === 0) return "0";
            const g = gcd(deg, 180);
            const num = deg / g;
            const den = 180 / g;
            const numPart = num === 1 ? "π" : `${num}π`;
            return den === 1 ? numPart : `${numPart}/${den}`;
        };

        // 12 種非軸上特殊角對應的 (a sin x + b cos x) 係數結構
        const cases = [
            { phi: 30,  aSign:  1, aRoot3: true,  bSign:  1, bRoot3: false, isRoot2: false },
            { phi: 45,  aSign:  1, aRoot3: false, bSign:  1, bRoot3: false, isRoot2: true  },
            { phi: 60,  aSign:  1, aRoot3: false, bSign:  1, bRoot3: true,  isRoot2: false },
            { phi: 120, aSign: -1, aRoot3: false, bSign:  1, bRoot3: true,  isRoot2: false },
            { phi: 135, aSign: -1, aRoot3: false, bSign:  1, bRoot3: false, isRoot2: true  },
            { phi: 150, aSign: -1, aRoot3: true,  bSign:  1, bRoot3: false, isRoot2: false },
            { phi: 210, aSign: -1, aRoot3: true,  bSign: -1, bRoot3: false, isRoot2: false },
            { phi: 225, aSign: -1, aRoot3: false, bSign: -1, bRoot3: false, isRoot2: true  },
            { phi: 240, aSign: -1, aRoot3: false, bSign: -1, bRoot3: true,  isRoot2: false },
            { phi: 300, aSign:  1, aRoot3: false, bSign: -1, bRoot3: true,  isRoot2: false },
            { phi: 315, aSign:  1, aRoot3: false, bSign: -1, bRoot3: false, isRoot2: true  },
            { phi: 330, aSign:  1, aRoot3: true,  bSign: -1, bRoot3: false, isRoot2: false }
        ];

        const picked = cases[Math.floor(Math.random() * cases.length)];
        const k = Math.floor(Math.random() * 3) + 1; // 縮放倍率 1 ~ 3
        const targetFn = Math.random() < 0.5 ? "sin" : "cos";

        // 格式化單一項係數
        const formatTerm = (sign, isRoot3, fnLatex, isFirst) => {
            const signStr = sign > 0 ? (isFirst ? "" : " + ") : (isFirst ? "-" : " - ");
            let magStr = "";
            if (isRoot3) {
                magStr = k === 1 ? "\\sqrt{3}" : `${k}\\sqrt{3}`;
            } else {
                magStr = k === 1 ? "" : `${k}`;
            }
            return `${signStr}${magStr}${fnLatex}`;
        };

        const exprStr =
            formatTerm(picked.aSign, picked.aRoot3, "\\sin x", true) +
            formatTerm(picked.bSign, picked.bRoot3, "\\cos x", false);

        // 計算振幅 R 與弧度相角 θ (0 < θ < 2π)
        const ansR = picked.isRoot2 ? (k === 1 ? "√2" : `${k}√2`) : `${2 * k}`;
        const ansThetaDeg = targetFn === "sin"
            ? picked.phi
            : (picked.phi - 90 + 360) % 360;
        const ansThetaRad = degToPiStr(ansThetaDeg);

        return {
            question: `請將 $f(x) = ${exprStr}$ 疊合為 $R\\${targetFn}(x + \\theta)$ 的形式（其中 $R > 0$，且 $0 < \\theta < 2\\pi$）。`,
            template: `$f(x) =$ {} $\\${targetFn}(x +$ {} $)$`,
            answer: [ansR, ansThetaRad],
            hint: "可用下方虛擬鍵盤輸入根號、π 與分數 (例如: 2√2、5π/6)。"
        };
    },
    // 15. 三角：週期函數 f(x) = A sin/cos(ωx + b) + k (弧度制)
    'trig-periodic': () => {
        const gcd = (x, y) => y === 0 ? Math.abs(x) : gcd(y, x % y);

        // 將 (num/den)π 格式化為「標準答案字串」(如 "2π/3", "π", "0")
        const formatPiAns = (num, den) => {
            if (num === 0) return "0";
            const sign = num * den < 0 ? "-" : "";
            num = Math.abs(num);
            den = Math.abs(den);
            const g = gcd(num, den);
            num /= g;
            den /= g;
            const numPart = num === 1 ? "π" : `${num}π`;
            return den === 1 ? `${sign}${numPart}` : `${sign}${numPart}/${den}`;
        };

        // 將 (num/den)π 格式化為「LaTeX 字串」(如 "\frac{2\pi}{3}", "\pi", "0")
        const formatPiLatex = (num, den) => {
            if (num === 0) return "0";
            const sign = num * den < 0 ? "-" : "";
            num = Math.abs(num);
            den = Math.abs(den);
            const g = gcd(num, den);
            num /= g;
            den /= g;
            const numPart = num === 1 ? "\\pi" : `${num}\\pi`;
            return den === 1 ? `${sign}${numPart}` : `${sign}\\frac{${numPart}}{${den}}`;
        };

        const subType = Math.floor(Math.random() * 3); // 0: 振幅與週期, 1: 最大與最小值, 2: 指定範圍內極值發生的 x
        const fn = Math.random() < 0.5 ? "sin" : "cos";

        const aPool = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
        const A = aPool[Math.floor(Math.random() * aPool.length)];
        const k = Math.floor(Math.random() * 11) - 5;

        // b 以 π 的分數倍表示
        const bPool = [
            { num: -1, den: 2 }, // -π/2
            { num: -1, den: 3 }, // -π/3
            { num: -1, den: 4 }, // -π/4
            { num: -1, den: 6 }, // -π/6
            { num:  0, den: 1 }, // 0
            { num:  1, den: 6 }, // π/6
            { num:  1, den: 4 }, // π/4
            { num:  1, den: 3 }, // π/3
            { num:  1, den: 2 }  // π/2
        ];
        const bObj = bPool[Math.floor(Math.random() * bPool.length)];

        // ω 設定：題型 2 固定為正整數 1, 2, 3；其餘可含負數與 1/2
        const wPool = subType === 2
            ? [
                { num: 1, den: 1, tex: "x" },
                { num: 2, den: 1, tex: "2x" },
                { num: 3, den: 1, tex: "3x" }
              ]
            : [
                { num:  1, den: 1, tex: "x" },
                { num: -1, den: 1, tex: "-x" },
                { num:  2, den: 1, tex: "2x" },
                { num: -2, den: 1, tex: "-2x" },
                { num:  3, den: 1, tex: "3x" },
                { num:  4, den: 1, tex: "4x" },
                { num:  1, den: 2, tex: "\\frac{1}{2}x" },
                { num: -1, den: 2, tex: "-\\frac{1}{2}x" }
              ];
        const wObj = wPool[Math.floor(Math.random() * wPool.length)];

        // 組合函數排版 f(x) = A fn(ωx + b) + k
        const aStr = A === 1 ? "" : (A === -1 ? "-" : `${A}`);
        let bStr = "";
        if (bObj.num > 0) bStr = ` + ${formatPiLatex(bObj.num, bObj.den)}`;
        else if (bObj.num < 0) bStr = ` - ${formatPiLatex(Math.abs(bObj.num), bObj.den)}`;
        const kStr = k > 0 ? ` + ${k}` : (k < 0 ? ` - ${Math.abs(k)}` : "");
        const funcStr = `f(x) = ${aStr}\\${fn}\\left(${wObj.tex}${bStr}\\right)${kStr}`;

        const amplitude = Math.abs(A);
        const periodNum = 2 * wObj.den;
        const periodDen = Math.abs(wObj.num);

        // 【題型 0】求振幅與週期
        if (subType === 0) {
            return {
                question: `已知週期函數 $${funcStr}$，求其振幅與週期。`,
                template: "振幅 = {} ，週期 = {}",
                answer: [amplitude.toString(), formatPiAns(periodNum, periodDen)],
                hint: "振幅與週期皆為正數，週期可用下方虛擬鍵盤輸入 π 與分數 (例如: 2π/3)。"
            };
        }

        // 【題型 1】求最大值與最小值
        if (subType === 1) {
            const maxVal = amplitude + k;
            const minVal = -amplitude + k;
            return {
                question: `已知週期函數 $${funcStr}$，求其最大值與最小值。`,
                template: "最大值 = {} ，最小值 = {}",
                answer: [maxVal.toString(), minVal.toString()],
                hint: "請直接輸入整數，注意 A 的正負號與常數項 k 的平移。"
            };
        }

        // 【題型 2】在 0 <= x < T 範圍內，求最大值或最小值發生時的 x
        const askMax = Math.random() < 0.5;
        const targetLabel = askMax ? "最大值" : "最小值";
        const needPlusOne = (askMax && A > 0) || (!askMax && A < 0);

        let tNum, tDen;
        if (fn === "sin") {
            tNum = needPlusOne ? 1 : 3;
            tDen = 2; // π/2 或 3π/2
        } else {
            tNum = needPlusOne ? 0 : 1;
            tDen = 1; // 0 或 π
        }

        // 解 ωx + b = t (mod 2π)，以分數精確運算並正規化至 [0, T)
        const xNum = tNum * bObj.den - bObj.num * tDen;
        const xDen = tDen * bObj.den * wObj.num;
        const tUnits = 2 * tDen * bObj.den; // 一個週期 T 在分母 xDen 下的分子單位數
        const normNum = ((xNum % tUnits) + tUnits) % tUnits;

        const periodLatex = formatPiLatex(periodNum, periodDen);

        return {
            question: `已知週期函數 $${funcStr}$，在 $0 \\le x < ${periodLatex}$ 的範圍內，當 $x$ 為何值時，$f(x)$ 有<strong>${targetLabel}</strong>？`,
            template: "$x =$ {}",
            answer: [formatPiAns(normNum, xDen)],
            hint: "可用下方虛擬鍵盤輸入 π 與分數 (例如: π/4 或 5π/12，若為 0 直接填 0)。"
        };
    },

};

// 單元名稱對照表 (對應按鈕 data-topic)
const topicNames = {
    'linear-equation': "直線方程式：求一般式",
    'quadratic-find-vertex': "二次函數：求對稱點",
    'quadratic-build': "二次函數：求方程式",
    'abs-inequality': "絕對值不等式",
    'am-gm-inequality': "算幾不等式",
    'polynomial-remainder': "多項式求餘式",
    'cubic-function': "三次函數：對稱點與形狀",
    'circle-line-extrema': "圓與直線：求最近/最遠點",
    'point-to-line-dist': "平面：點到直線距離",
    'binomial-theorem': "二項式定理：求係數",
    'coterminal-angle': "三角：最小正同界角",
    'special-trig-values': "三角：特殊角 sin/cos/tan",
    'trig-angle-transform': "三角：特殊角度關係轉換",
    'trig-superposition': "三角：正餘弦疊合",
    'trig-periodic': "三角：週期函數"
};

// 🎮 事件：點擊單元按鈕，進入練功房
if (basicSkillsSelection) {
    document.querySelectorAll('.skill-topic-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentPracticeTopic = e.target.getAttribute('data-topic');
            practiceTopicTitle.innerText = `🎯 修練中：${topicNames[currentPracticeTopic]}`;
            
            basicSkillsSelection.style.display = 'none';
            basicSkillsPracticeRoom.style.display = 'block';
            
            generateNewQuestion(); // 進入立刻出題
            loadStudentTodayBasicStats(); // ➕ 讀取今日累計題數與正確率
        });
    });
}

// 🧠 核心：產生新題目並渲染骨幹
// 🧠 核心：產生新題目並渲染骨幹與選項按鈕
function generateNewQuestion() {
    practiceSubmitBtn.style.display = "inline-block";
    practiceFeedbackArea.style.display = "none";
    
    const qData = questionGenerators[currentPracticeTopic]();
    currentPracticeAnswer = qData.answer;
    currentPracticeChoiceAnswer = qData.choiceAnswer || null;
    selectedPracticeChoice = null;
    
    // 1. 渲染題目
    practiceQuestionDisplay.innerHTML = renderMixedMath(qData.question);
    
    // 2. 顯示提示字
    document.getElementById('practice-hint-text').innerText = "💡 " + (qData.hint || "請填寫答案");
    
    // 3. 渲染骨幹填空
    const container = document.getElementById('practice-answer-container');
    let html = "";
    if (qData.template) {
        let renderedTemplate = renderMixedMath(qData.template);
        html += `<div style="width: 100%; display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 6px;">` +
                renderedTemplate.replace(/\{\}/g, `<input type="text" class="practice-sk-input" style="width: 115px; padding: 10px; text-align: center; border: 2px solid #bdc3c7; border-radius: 8px; font-size: 18px; outline: none; margin: 0 5px;">`) +
                `</div>`;
    }

    // 4. 若該題有圖形選擇題，渲染六選一按鈕
    if (qData.choices && qData.choices.length > 0) {
        html += `<div class="practice-choice-grid">`;
        qData.choices.forEach(ch => {
            html += `
                <button type="button" class="practice-choice-btn" data-value="${ch.value}">
                    ${ch.svg}
                    <span class="practice-choice-label">${ch.label}</span>
                </button>
            `;
        });
        html += `</div>`;
    }

    container.innerHTML = html;

    // 綁定選擇按鈕點擊事件
    container.querySelectorAll('.practice-choice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('.practice-choice-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedPracticeChoice = btn.getAttribute('data-value');
        });
    });

    // 在 generateNewQuestion() 內，找到 .practice-sk-input 綁定焦點：
    const allInputs = container.querySelectorAll('.practice-sk-input');
    allInputs.forEach(inp => {
        inp.style.width = "115px"; // 放寬以容納含根號的算式
        inp.addEventListener('focus', () => { activePracticeInput = inp; });
    });
    if (allInputs.length > 0) {
        activePracticeInput = allInputs[0];
        allInputs[0].focus();
    }
}

// 🎯 事件：送出答案驗證 (支援多個空格 + 圖形選擇題)
if (practiceSubmitBtn) {
    practiceSubmitBtn.addEventListener('click', () => {
        const inputs = document.querySelectorAll('.practice-sk-input');
        const userAnswers = Array.from(inputs).map(inp => inp.value.replace(/\s+/g, ""));
        
        if (userAnswers.some(ans => ans === "")) {
            alert("還有空格尚未填寫喔！");
            return;
        }
        if (currentPracticeChoiceAnswer && !selectedPracticeChoice) {
            alert("請選擇一個函數圖形形狀！");
            return;
        }
        
        practiceSubmitBtn.style.display = "none";
        practiceFeedbackArea.style.display = "block";
        inputs.forEach(inp => inp.disabled = true);
       
        // 檢查填空題 (支援根號與分數的數值等價比對)
        const isCellCorrect = (userStr, expectedStr) => {
            if (userStr === expectedStr) return true;
            const uVal = evalMathExpr(userStr);
            const eVal = evalMathExpr(expectedStr);
            if (!isNaN(uVal) && !isNaN(eVal)) {
                return Math.abs(uVal - eVal) < 1e-4;
            }
            return false;
        };

        let isInputsCorrect = true;
        for (let i = 0; i < userAnswers.length; i++) {
            if (!isCellCorrect(userAnswers[i], currentPracticeAnswer[i])) {
                isInputsCorrect = false;
                break;
            }
        }

        // 檢查圖形選擇題
        const isChoiceCorrect = !currentPracticeChoiceAnswer || (selectedPracticeChoice === currentPracticeChoiceAnswer);
        const isAllCorrect = isInputsCorrect && isChoiceCorrect;
        // ➕ 寫入該學生今日的基本功練習紀錄
        recordBasicSkillAttempt(currentPracticeTopic, isAllCorrect);
        // ➕ 即時更新右上角統計數字
        studentTodayTotal++;
        if (isAllCorrect) studentTodayCorrect++;
        updateStudentTodayStatsUI();

        // 標記按鈕對錯狀態
        const choiceBtns = document.querySelectorAll('.practice-choice-btn');
        choiceBtns.forEach(btn => {
            btn.disabled = true;
            const val = btn.getAttribute('data-value');
            if (val === currentPracticeChoiceAnswer) btn.classList.add('correct');
            else if (val === selectedPracticeChoice && !isChoiceCorrect) btn.classList.add('wrong');
        });
        
        if (isAllCorrect) {
            inputs.forEach(inp => { inp.style.borderColor = "#27ae60"; inp.style.backgroundColor = "#eafaf1"; });
            practiceFeedbackArea.style.backgroundColor = "#e8f8f5";
            practiceFeedbackText.style.color = "#27ae60";
            practiceFeedbackText.innerText = "✅ 完全正確！太棒了！";
        } else {
            inputs.forEach((inp, idx) => {
                const ok = isCellCorrect(userAnswers[idx], currentPracticeAnswer[idx]);
                inp.style.borderColor = ok ? "#27ae60" : "#e74c3c";
                inp.style.backgroundColor = ok ? "#eafaf1" : "#fdedec";
            });
            practiceFeedbackArea.style.backgroundColor = "#fadbd8";
            practiceFeedbackText.style.color = "#c0392b";
            const correctHtml = currentPracticeAnswer.map(ans => answerToKaTeX(ans)).join(" , ");
            const detailMsg = currentPracticeAnswer.length > 0
             ? `正確數值依序是：${correctHtml} ${currentPracticeChoiceAnswer ? "（正確選項已用綠色框標示）" : ""}`
                : "正確答案已用綠色框標示";
            practiceFeedbackText.innerHTML = `❌ 答錯囉！<br><span style="font-size:18px; font-weight:normal; color:#2c3e50; display:block; margin-top:12px;">${detailMsg}</span>`;
        }
    });
    
    document.getElementById('practice-answer-container').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            practiceSubmitBtn.click();
        }
    });
}

// 🔄 事件：再練一題
if (practiceNextBtn) {
    practiceNextBtn.addEventListener('click', generateNewQuestion);
}

// 🚪 事件：退出修練
if (exitPracticeBtn) {
    exitPracticeBtn.addEventListener('click', () => {
        basicSkillsPracticeRoom.style.display = 'none';
        basicSkillsSelection.style.display = 'block';
    });
}

// ==========================================
// 13-2. 基本功道場：學生紀錄寫入 & 老師後台報表
// ==========================================

// 取得本地日期字串 YYYY-MM-DD (避免 UTC 時差導致半夜跨日錯誤)
function getLocalDateStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// [學生端] 每次作答後自動累加至 Firestore
async function recordBasicSkillAttempt(topicKey, isCorrect) {
    // 若老師正在使用「模擬學生視角」測試題目，不寫入資料庫以免汙染學生真實成績
    const exitSimBtn = document.getElementById('exit-simulation-btn');
    if (isAdmin || !currentLoggedInStudent || (exitSimBtn && exitSimBtn.style.display === 'block')) {
        return;
    }

    try {
        const todayStr = getLocalDateStr();
        const docId = `${currentLoggedInStudent}_${todayStr}`;
        await setDoc(doc(db, "basic_skills_records", docId), {
            student: currentLoggedInStudent,
            date: todayStr,
            lastUpdated: serverTimestamp(),
            topics: {
                [topicKey]: {
                    total: increment(1),
                    correct: increment(isCorrect ? 1 : 0)
                }
            }
        }, { merge: true });
    } catch (err) {
        console.error("寫入基本功練習紀錄失敗：", err);
    }
}

// [老師端] 讀取特定學生指定日期的練習紀錄
async function loadAdminBasicSkillsReport() {
    if (!adminSelectedStudent || !adminBasicSkillsReportContent) return;

    const targetDate = (adminBasicSkillsDate && adminBasicSkillsDate.value) ? adminBasicSkillsDate.value : getLocalDateStr();
    adminBasicSkillsReportContent.innerHTML = "<p style='color: #7f8c8d; text-align: center;'>🔄 正在讀取練習紀錄...</p>";

    try {
        const docId = `${adminSelectedStudent}_${targetDate}`;
        const snap = await getDoc(doc(db, "basic_skills_records", docId));

        if (!snap.exists() || !snap.data().topics) {
            adminBasicSkillsReportContent.innerHTML = `<p style="color: #7f8c8d; text-align: center; margin: 10px 0;">📭 <strong>${adminSelectedStudent}</strong> 在 <strong>${targetDate}</strong> 還沒有基本功練習紀錄喔！</p>`;
            return;
        }

        const data = snap.data();
        const topics = data.topics;
        const lastTime = data.lastUpdated ? new Date(data.lastUpdated.toMillis()).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }) : "未知";

        let grandTotal = 0;
        let grandCorrect = 0;
        let rowsHtml = "";

        Object.keys(topics).forEach(topicKey => {
            const stat = topics[topicKey];
            const total = stat.total || 0;
            const correct = stat.correct || 0;
            if (total === 0) return;

            grandTotal += total;
            grandCorrect += correct;

            const rate = Math.round((correct / total) * 100);
            const rateColor = rate >= 80 ? "#27ae60" : (rate >= 60 ? "#f39c12" : "#e74c3c");
            const name = topicNames[topicKey] || topicKey;

            rowsHtml += `
                <tr style="border-bottom: 1px solid #ecf0f1;">
                    <td style="padding: 12px 8px; font-weight: bold; color: #2c3e50;">${name}</td>
                    <td style="padding: 12px 8px; text-align: center;">${total} 題</td>
                    <td style="padding: 12px 8px; text-align: center; color: #27ae60; font-weight: bold;">${correct} 題</td>
                    <td style="padding: 12px 8px; text-align: center; font-weight: bold; color: ${rateColor};">${rate}%</td>
                </tr>
            `;
        });

        const overallRate = grandTotal > 0 ? Math.round((grandCorrect / grandTotal) * 100) : 0;

        adminBasicSkillsReportContent.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px dashed #ccc;">
                <div>
                    <h4 style="margin: 0; color: #2c3e50;">🧑‍🎓 ${adminSelectedStudent}（${targetDate}）</h4>
                    <span style="font-size: 12px; color: #7f8c8d;">最後練習時間：${lastTime}</span>
                </div>
                <div style="background: #fdf2e9; padding: 6px 14px; border-radius: 20px; font-size: 14px; font-weight: bold; color: #d35400;">
                    當日總計：${grandTotal} 題｜總正確率：${overallRate}%
                </div>
            </div>
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <thead>
                        <tr style="background: #f8f9fa; color: #7f8c8d; border-bottom: 2px solid #e0e0e0;">
                            <th style="padding: 10px 8px; text-align: left;">練習單元</th>
                            <th style="padding: 10px 8px; text-align: center;">練習題數</th>
                            <th style="padding: 10px 8px; text-align: center;">答對題數</th>
                            <th style="padding: 10px 8px; text-align: center;">正確率</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        console.error("讀取基本功紀錄失敗：", err);
        adminBasicSkillsReportContent.innerHTML = "<p style='color: #e74c3c; text-align: center;'>讀取失敗，請檢查網路連線或 Firestore 權限設定。</p>";
    }
}

// 綁定老師端日期切換與重新整理按鈕
if (adminBasicSkillsDate) {
    adminBasicSkillsDate.addEventListener('change', loadAdminBasicSkillsReport);
}
const adminBasicSkillsRefreshBtn = document.getElementById('admin-basic-skills-refresh-btn');
if (adminBasicSkillsRefreshBtn) {
    adminBasicSkillsRefreshBtn.addEventListener('click', loadAdminBasicSkillsReport);
}
// ==========================================
// 13-3. 基本功道場：虛擬鍵盤互動邏輯
// ==========================================
const mathKeyboard = document.getElementById('practice-math-keyboard');
if (mathKeyboard) {
    mathKeyboard.addEventListener('mousedown', (e) => {
        const btn = e.target.closest('.math-key-btn');
        if (!btn) return;
        e.preventDefault(); // 防止輸入框失去焦點

        if (!activePracticeInput || activePracticeInput.disabled) return;

        const val = btn.getAttribute('data-val');
        const action = btn.getAttribute('data-action');
        const start = activePracticeInput.selectionStart ?? activePracticeInput.value.length;
        const end = activePracticeInput.selectionEnd ?? activePracticeInput.value.length;
        const text = activePracticeInput.value;

        if (val) {
            activePracticeInput.value = text.slice(0, start) + val + text.slice(end);
            const newPos = start + val.length;
            activePracticeInput.setSelectionRange(newPos, newPos);
        } else if (action === 'backspace') {
            if (start !== end) {
                activePracticeInput.value = text.slice(0, start) + text.slice(end);
                activePracticeInput.setSelectionRange(start, start);
            } else if (start > 0) {
                activePracticeInput.value = text.slice(0, start - 1) + text.slice(end);
                activePracticeInput.setSelectionRange(start - 1, start - 1);
            }
        } else if (action === 'clear') {
            activePracticeInput.value = "";
        }
        activePracticeInput.focus();
    });
}

// [學生端] 更新練功房右上角的今日統計標籤
function updateStudentTodayStatsUI() {
    const badge = document.getElementById('student-today-stats');
    if (!badge) return;

    if (studentTodayTotal === 0) {
        badge.innerText = "📊 今日：0 題｜正確率 --%";
    } else {
        const rate = Math.round((studentTodayCorrect / studentTodayTotal) * 100);
        badge.innerText = `📊 今日：${studentTodayTotal} 題｜正確率 ${rate}%`;
    }
}

// [學生端] 從 Firestore 讀取「當下單元」今日的題數與答對數
async function loadStudentTodayBasicStats() {
    studentTodayTotal = 0;
    studentTodayCorrect = 0;
    updateStudentTodayStatsUI();

    if (!currentLoggedInStudent || !currentPracticeTopic) return;

    try {
        const docId = `${currentLoggedInStudent}_${getLocalDateStr()}`;
        const snap = await getDoc(doc(db, "basic_skills_records", docId));

        if (snap.exists() && snap.data().topics && snap.data().topics[currentPracticeTopic]) {
            const stat = snap.data().topics[currentPracticeTopic];
            studentTodayTotal = stat.total || 0;
            studentTodayCorrect = stat.correct || 0;
            updateStudentTodayStatsUI();
        }
    } catch (err) {
        console.error("讀取學生今日練習統計失敗：", err);
    }
}