// DOM 요소들
const elements = {
  diskList: document.getElementById('disk-list'),
  folderTree: document.getElementById('folder-tree'),
  folderTreePanel: document.getElementById('folder-tree-panel'),
  fileList: document.getElementById('file-list'),
  contentArea: document.getElementById('content-area'),
  welcomeScreen: document.getElementById('welcome-screen'),
  breadcrumb: document.getElementById('breadcrumb'),
  searchInput: document.getElementById('search-input'),
  diskInfoPanel: document.getElementById('disk-info-panel'),
  statusText: document.getElementById('status-text'),
  statusCount: document.getElementById('status-count'),
  currentFolderName: document.getElementById('current-folder-name'),
  fileCountLabel: document.getElementById('file-count-label'),
  resizeHandle: document.getElementById('resize-handle'),
  
  // 검색 관련
  searchResultsArea: document.getElementById('search-results-area'),
  searchList: document.getElementById('search-list'),
  searchResultCount: document.getElementById('search-result-count'),
  btnCloseSearch: document.getElementById('btn-close-search'),
  searchAll: document.getElementById('search-all'),
  searchDisk: document.getElementById('search-disk'),
  searchFolder: document.getElementById('search-folder'),
  
  // 디스크 정보
  infoDiskName: document.getElementById('info-disk-name'),
  infoScanDate: document.getElementById('info-scan-date'),
  infoFileCount: document.getElementById('info-file-count'),
  infoUsedSize: document.getElementById('info-used-size'),
  infoDiskTotal: document.getElementById('info-disk-total'),
  infoDiskFree: document.getElementById('info-disk-free'),
  infoUsagePercent: document.getElementById('info-usage-percent'),
  storageBarFill: document.getElementById('storage-bar-fill'),
  
  // 모달
  scanModal: document.getElementById('scan-modal'),
  inputDiskName: document.getElementById('input-disk-name'),
  inputFolderPath: document.getElementById('input-folder-path'),
  scanProgress: document.getElementById('scan-progress'),
  progressText: document.getElementById('progress-text'),
  
  statsModal: document.getElementById('stats-modal'),
  statsContainer: document.getElementById('stats-container'),
  
  // 중복 파일 찾기
  duplicatesModal: document.getElementById('duplicates-modal'),
  duplicatesResultModal: document.getElementById('duplicates-result-modal'),
  duplicatesList: document.getElementById('duplicates-list'),
  dupResultSummary: document.getElementById('dup-result-summary'),
  dupScopeAll: document.getElementById('dup-scope-all'),
  dupScopeDisk: document.getElementById('dup-scope-disk'),
  dupMinSize: document.getElementById('dup-min-size'),
  
  // 비밀번호
  passwordOverlay: document.getElementById('password-overlay'),
  passwordTitle: document.getElementById('password-title'),
  passwordDesc: document.getElementById('password-desc'),
  passwordInput: document.getElementById('password-input'),
  passwordConfirm: document.getElementById('password-confirm'),
  passwordError: document.getElementById('password-error'),
  passwordSubmit: document.getElementById('password-submit'),
  
  // 설정
  settingsModal: document.getElementById('settings-modal'),
  passwordManageModal: document.getElementById('password-manage-modal'),
  passwordManageTitle: document.getElementById('password-manage-title'),
  oldPasswordGroup: document.getElementById('old-password-group'),
  oldPasswordInput: document.getElementById('old-password-input'),
  newPasswordInput: document.getElementById('new-password-input'),
  confirmPasswordInput: document.getElementById('confirm-password-input'),
  passwordManageError: document.getElementById('password-manage-error'),
  btnSetPassword: document.getElementById('btn-set-password'),
  btnChangePassword: document.getElementById('btn-change-password'),
  btnRemovePassword: document.getElementById('btn-remove-password'),
  
  // 버튼
  btnScan: document.getElementById('btn-scan'),
  btnScanWelcome: document.getElementById('btn-scan-welcome'),
  btnFindDuplicates: document.getElementById('btn-find-duplicates'),
  btnSettings: document.getElementById('btn-settings'),
  btnBrowse: document.getElementById('btn-browse'),
  btnStartScan: document.getElementById('btn-start-scan'),
  btnCancelScan: document.getElementById('btn-cancel-scan'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCloseStats: document.getElementById('btn-close-stats'),
  btnCloseDuplicates: document.getElementById('btn-close-duplicates'),
  btnCancelDuplicates: document.getElementById('btn-cancel-duplicates'),
  btnStartDuplicates: document.getElementById('btn-start-duplicates'),
  btnCloseDupResult: document.getElementById('btn-close-dup-result'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  btnClosePasswordManage: document.getElementById('btn-close-password-manage'),
  btnCancelPasswordManage: document.getElementById('btn-cancel-password-manage'),
  btnSavePassword: document.getElementById('btn-save-password')
};

// 상태
let state = {
  currentDiskId: null,
  currentPath: '',
  disks: [],
  files: [],
  folders: [],
  expandedFolders: new Set(),
  searchTimeout: null,
  sortBy: 'name',      // 정렬 기준: name, extension, size, date
  sortOrder: 'asc',    // 정렬 순서: asc, desc
  isSearchMode: false, // 검색 모드 여부
  searchResults: [],   // 검색 결과
  searchSortBy: 'name',    // 검색 결과 정렬 기준
  searchSortOrder: 'asc',  // 검색 결과 정렬 순서
  
  // 파일 리스트 컬럼 너비
  colWidths: {
    name: 250,
    ext: 70,
    count: 60,
    size: 120,
    date: 150
  },
  
  // 검색 결과 컬럼 너비
  searchColWidths: {
    disk: 100,
    path: 200,
    file: 180,
    sext: 70,
    scount: 60,
    ssize: 110,
    sdate: 140
  }
};

// 유틸리티 함수
function formatSize(bytes) {
  if (bytes === null || bytes === undefined) return '0';
  return Math.floor(bytes).toLocaleString('ko-KR');
}

// 읽기 쉬운 용량 포맷 (GB, TB 등)
function formatSizeReadable(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(i > 1 ? 2 : 0) + ' ' + units[i];
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 파일 정렬 함수
function sortFiles(files) {
  const sorted = [...files];
  
  sorted.sort((a, b) => {
    let comparison = 0;
    
    switch (state.sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name, 'ko');
        break;
      case 'extension':
        const extA = (a.extension || '').toLowerCase();
        const extB = (b.extension || '').toLowerCase();
        comparison = extA.localeCompare(extB, 'ko');
        if (comparison === 0) {
          comparison = a.name.localeCompare(b.name, 'ko');
        }
        break;
      case 'count':
        const countA = a.is_directory ? (a.file_count || 0) : 1;
        const countB = b.is_directory ? (b.file_count || 0) : 1;
        comparison = countA - countB;
        break;
      case 'size':
        comparison = (a.size || 0) - (b.size || 0);
        break;
      case 'date':
        const dateA = a.modified_date ? new Date(a.modified_date).getTime() : 0;
        const dateB = b.modified_date ? new Date(b.modified_date).getTime() : 0;
        comparison = dateA - dateB;
        break;
    }
    
    return state.sortOrder === 'asc' ? comparison : -comparison;
  });
  
  return sorted;
}

// 정렬 헤더 클릭 처리
function handleSortClick(sortBy) {
  if (state.sortBy === sortBy) {
    // 같은 컬럼 클릭시 정렬 순서 반전
    state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    // 다른 컬럼 클릭시 해당 컬럼으로 오름차순 정렬
    state.sortBy = sortBy;
    state.sortOrder = 'asc';
  }
  
  renderFileList();
  updateSortIndicators();
}

// 정렬 표시 업데이트
function updateSortIndicators() {
  document.querySelectorAll('.file-list-header .sortable').forEach(col => {
    const colSort = col.dataset.sort;
    col.classList.remove('active', 'asc', 'desc');
    
    if (colSort === state.sortBy) {
      col.classList.add('active', state.sortOrder);
    }
  });
}

// 검색 결과 정렬 함수
function sortSearchResults(results) {
  const sorted = [...results];
  
  sorted.sort((a, b) => {
    let comparison = 0;
    
    switch (state.searchSortBy) {
      case 'disk':
        comparison = (a.disk_name || '').localeCompare(b.disk_name || '', 'ko');
        break;
      case 'path':
        comparison = (a.parent_path || '').localeCompare(b.parent_path || '', 'ko');
        break;
      case 'name':
        comparison = a.name.localeCompare(b.name, 'ko');
        break;
      case 'extension':
        const extA = (a.extension || '').toLowerCase();
        const extB = (b.extension || '').toLowerCase();
        comparison = extA.localeCompare(extB, 'ko');
        if (comparison === 0) {
          comparison = a.name.localeCompare(b.name, 'ko');
        }
        break;
      case 'count':
        const countA = a.is_directory ? (a.file_count || 0) : 1;
        const countB = b.is_directory ? (b.file_count || 0) : 1;
        comparison = countA - countB;
        break;
      case 'size':
        comparison = (a.size || 0) - (b.size || 0);
        break;
      case 'date':
        const dateA = a.modified_date ? new Date(a.modified_date).getTime() : 0;
        const dateB = b.modified_date ? new Date(b.modified_date).getTime() : 0;
        comparison = dateA - dateB;
        break;
    }
    
    return state.searchSortOrder === 'asc' ? comparison : -comparison;
  });
  
  return sorted;
}

// 검색 결과 정렬 헤더 클릭 처리
function handleSearchSortClick(sortBy) {
  if (state.searchSortBy === sortBy) {
    state.searchSortOrder = state.searchSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    state.searchSortBy = sortBy;
    state.searchSortOrder = 'asc';
  }
  
  renderSearchResults();
}

// 검색 결과 정렬 표시 업데이트
function updateSearchSortIndicators() {
  document.querySelectorAll('#search-list-header .sortable').forEach(col => {
    const colSort = col.dataset.sort;
    col.classList.remove('active', 'asc', 'desc');
    
    if (colSort === state.searchSortBy) {
      col.classList.add('active', state.searchSortOrder);
    }
  });
}

function getFileIconColor(extension) {
  const extColors = {
    '.jpg': '#e74c3c', '.jpeg': '#e74c3c', '.png': '#e74c3c', '.gif': '#e74c3c', '.bmp': '#e74c3c', '.webp': '#e74c3c',
    '.mp4': '#9b59b6', '.avi': '#9b59b6', '.mkv': '#9b59b6', '.mov': '#9b59b6', '.wmv': '#9b59b6',
    '.mp3': '#1abc9c', '.wav': '#1abc9c', '.flac': '#1abc9c', '.aac': '#1abc9c',
    '.pdf': '#e74c3c', '.doc': '#3498db', '.docx': '#3498db', '.xls': '#27ae60', '.xlsx': '#27ae60', '.ppt': '#e67e22', '.pptx': '#e67e22',
    '.zip': '#f39c12', '.rar': '#f39c12', '.7z': '#f39c12', '.tar': '#f39c12', '.gz': '#f39c12',
    '.exe': '#95a5a6', '.msi': '#95a5a6',
    '.js': '#f1c40f', '.ts': '#3498db', '.py': '#3498db', '.html': '#e74c3c', '.css': '#3498db', '.json': '#f1c40f'
  };
  return extColors[extension?.toLowerCase()] || '#7ec8e3';
}

// 디스크 목록 로드
async function loadDisks() {
  try {
    state.disks = await window.api.getDisks();
    renderDiskList();
  } catch (err) {
    console.error('Failed to load disks:', err);
    setStatus('디스크 목록 로드 실패');
  }
}

// 디스크 목록 렌더링
function renderDiskList() {
  if (state.disks.length === 0) {
    elements.diskList.innerHTML = `
      <li class="empty-state" style="padding: 20px;">
        <p style="font-size: 12px; color: var(--text-muted);">저장된 디스크가 없습니다</p>
      </li>
    `;
    return;
  }
  
  elements.diskList.innerHTML = state.disks.map(disk => `
    <li class="disk-list-item ${disk.id === state.currentDiskId ? 'active' : ''}" 
        data-disk-id="${disk.id}">
      <div class="disk-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </div>
      <div class="disk-info">
        <div class="disk-name">${disk.name}</div>
        <div class="disk-meta">${formatSize(disk.used_size)} · ${disk.file_count?.toLocaleString() || 0}개</div>
      </div>
      <div class="disk-actions">
        <button class="stats" title="통계 보기" data-disk-id="${disk.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 20V10"/>
            <path d="M12 20V4"/>
            <path d="M6 20v-6"/>
          </svg>
        </button>
        <button class="delete" title="삭제" data-disk-id="${disk.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </div>
    </li>
  `).join('');
  
  // 이벤트 바인딩
  elements.diskList.querySelectorAll('.disk-list-item').forEach(item => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('.disk-actions')) return;
      const diskId = parseInt(item.dataset.diskId);
      selectDisk(diskId);
    });
  });
  
  elements.diskList.querySelectorAll('.disk-actions .stats').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showStats(parseInt(btn.dataset.diskId));
    });
  });
  
  elements.diskList.querySelectorAll('.disk-actions .delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteDisk(parseInt(btn.dataset.diskId));
    });
  });
}

// 디스크 선택
async function selectDisk(diskId) {
  state.currentDiskId = diskId;
  state.currentPath = '';
  state.expandedFolders.clear();
  
  // 검색 모드 종료
  state.isSearchMode = false;
  state.searchResults = [];
  elements.searchInput.value = '';
  elements.searchResultsArea.style.display = 'none';
  
  // 활성 상태 업데이트
  elements.diskList.querySelectorAll('.disk-list-item').forEach(item => {
    item.classList.toggle('active', parseInt(item.dataset.diskId) === diskId);
  });
  
  // 디스크 정보 표시
  const disk = state.disks.find(d => d.id === diskId);
  if (disk) {
    elements.infoDiskName.textContent = disk.name;
    elements.infoScanDate.textContent = formatDate(disk.scan_date);
    elements.infoFileCount.textContent = (disk.file_count || 0).toLocaleString() + '개';
    elements.infoUsedSize.textContent = formatSizeReadable(disk.used_size);
    
    // 디스크 전체 용량과 남은 용량
    const diskTotal = disk.disk_total_size || 0;
    const diskFree = disk.disk_free_size || 0;
    const diskUsed = diskTotal - diskFree;
    
    elements.infoDiskTotal.textContent = formatSizeReadable(diskTotal);
    elements.infoDiskFree.textContent = formatSizeReadable(diskFree);
    
    // 사용률 계산
    const usagePercent = diskTotal > 0 ? ((diskUsed / diskTotal) * 100).toFixed(1) : 0;
    elements.infoUsagePercent.textContent = usagePercent + '%';
    elements.storageBarFill.style.width = usagePercent + '%';
    
    elements.diskInfoPanel.style.display = 'flex';
  }
  
  // 폴더 트리 로드
  await loadFolderTree();
  
  // 루트 파일 로드
  await loadFiles();
  
  // UI 상태 업데이트
  elements.welcomeScreen.style.display = 'none';
  elements.contentArea.style.display = 'flex';
  updateBreadcrumb();
}

// 폴더 트리 로드
async function loadFolderTree() {
  if (!state.currentDiskId) return;
  
  try {
    state.folders = await window.api.getFolders(state.currentDiskId);
    renderFolderTree();
  } catch (err) {
    console.error('Failed to load folder tree:', err);
  }
}

// 폴더 트리 렌더링
function renderFolderTree() {
  // 폴더들을 트리 구조로 변환
  const rootFolders = state.folders.filter(f => !f.parent_path || f.parent_path === '');
  
  const disk = state.disks.find(d => d.id === state.currentDiskId);
  const rootName = disk ? disk.name : '루트';
  
  let html = `
    <div class="tree-item">
      <div class="tree-item-content ${state.currentPath === '' ? 'selected' : ''}" data-path="">
        <span class="tree-toggle ${rootFolders.length > 0 ? 'expanded' : 'hidden'}">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 17l5-5-5-5v10z"/></svg>
        </span>
        <span class="tree-folder-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
          </svg>
        </span>
        <span class="tree-label">${rootName}</span>
      </div>
      <div class="tree-children expanded">
        ${renderTreeItems(rootFolders, '')}
      </div>
    </div>
  `;
  
  elements.folderTree.innerHTML = html;
  bindTreeEvents();
}

// 트리 아이템 렌더링 (재귀)
function renderTreeItems(folders, parentPath) {
  return folders.map(folder => {
    const folderPath = folder.path;
    const children = state.folders.filter(f => f.parent_path === folderPath);
    const hasChildren = children.length > 0;
    const isExpanded = state.expandedFolders.has(folderPath);
    const isSelected = state.currentPath === folderPath;
    
    return `
      <div class="tree-item">
        <div class="tree-item-content ${isSelected ? 'selected' : ''}" data-path="${folderPath}">
          <span class="tree-toggle ${hasChildren ? (isExpanded ? 'expanded' : '') : 'hidden'}" data-path="${folderPath}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 17l5-5-5-5v10z"/></svg>
          </span>
          <span class="tree-folder-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
            </svg>
          </span>
          <span class="tree-label" title="${folder.name}">${folder.name}</span>
        </div>
        ${hasChildren ? `
          <div class="tree-children ${isExpanded ? 'expanded' : ''}">
            ${isExpanded ? renderTreeItems(children, folderPath) : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

// 트리 이벤트 바인딩
function bindTreeEvents() {
  // 폴더 클릭 (선택)
  elements.folderTree.querySelectorAll('.tree-item-content').forEach(item => {
    item.addEventListener('click', (e) => {
      const path = item.dataset.path;
      
      // 토글 버튼 클릭이면 확장/축소만
      if (e.target.closest('.tree-toggle')) {
        toggleFolder(path);
        return;
      }
      
      // 폴더 선택
      selectFolder(path);
    });
    
    // 더블클릭으로 확장/축소
    item.addEventListener('dblclick', () => {
      const path = item.dataset.path;
      toggleFolder(path);
    });
  });
}

// 폴더 확장/축소
function toggleFolder(path) {
  if (state.expandedFolders.has(path)) {
    state.expandedFolders.delete(path);
  } else {
    state.expandedFolders.add(path);
  }
  renderFolderTree();
  
  // 현재 선택된 폴더 유지
  const selectedItem = elements.folderTree.querySelector(`.tree-item-content[data-path="${state.currentPath}"]`);
  if (selectedItem) {
    selectedItem.classList.add('selected');
  }
}

// 폴더 선택
async function selectFolder(path) {
  state.currentPath = path;
  
  // 선택 상태 업데이트
  elements.folderTree.querySelectorAll('.tree-item-content').forEach(item => {
    item.classList.toggle('selected', item.dataset.path === path);
  });
  
  // 파일 목록 로드
  await loadFiles();
  updateBreadcrumb();
  
  // 현재 폴더 이름 업데이트
  if (path === '') {
    const disk = state.disks.find(d => d.id === state.currentDiskId);
    elements.currentFolderName.textContent = disk ? disk.name : '루트';
  } else {
    const folderName = path.split(/[\\\/]/).pop();
    elements.currentFolderName.textContent = folderName;
  }
}

// 파일 목록 로드
async function loadFiles() {
  if (!state.currentDiskId) return;
  
  try {
    state.files = await window.api.getFiles(state.currentDiskId, state.currentPath);
    renderFileList();
    updateStatus();
  } catch (err) {
    console.error('Failed to load files:', err);
    setStatus('파일 목록 로드 실패');
  }
}

// 파일 검색 실행
async function executeSearch(keyword) {
  if (!keyword.trim()) {
    closeSearchResults();
    return;
  }
  
  const searchScope = document.querySelector('input[name="search-scope"]:checked').value;
  
  try {
    let results = [];
    
    if (searchScope === 'all') {
      // 전체 검색
      results = await window.api.searchAll(keyword);
    } else if (searchScope === 'disk') {
      // 디스크 검색
      if (!state.currentDiskId) {
        alert('디스크를 먼저 선택하세요.');
        return;
      }
      results = await window.api.searchDisk(state.currentDiskId, keyword);
    } else if (searchScope === 'folder') {
      // 현재 폴더 검색
      if (!state.currentDiskId) {
        alert('디스크를 먼저 선택하세요.');
        return;
      }
      results = await window.api.searchFolder(state.currentDiskId, state.currentPath, keyword);
    }
    
    state.searchResults = results;
    state.isSearchMode = true;
    showSearchResults();
    setStatus(`"${keyword}" 검색 완료`);
    
  } catch (err) {
    console.error('Search failed:', err);
    setStatus('검색 실패');
  }
}

// 검색 결과 표시
function showSearchResults() {
  elements.contentArea.style.display = 'none';
  elements.welcomeScreen.style.display = 'none';
  elements.searchResultsArea.style.display = 'flex';
  
  renderSearchResults();
}

// 검색 결과 렌더링 (정렬 적용)
function renderSearchResults() {
  elements.searchResultCount.textContent = `(${state.searchResults.length}개 결과)`;
  
  if (state.searchResults.length === 0) {
    elements.searchList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <p>검색 결과가 없습니다</p>
      </div>
    `;
    return;
  }
  
  // 정렬 적용
  const sortedResults = sortSearchResults(state.searchResults);
  
  elements.searchList.innerHTML = sortedResults.map(file => {
    const isFolder = file.is_directory;
    const iconColor = isFolder ? '' : `color: ${getFileIconColor(file.extension)};`;
    const sizeText = formatSize(file.size);
    const fileCount = isFolder ? (file.file_count || 0) : 1;
    const extText = isFolder ? '폴더' : (file.extension || '-').replace('.', '').toUpperCase();
    const parentPath = file.parent_path || '';
    
    return `
      <div class="search-row ${isFolder ? 'folder' : ''}" data-disk-id="${file.disk_id}" data-path="${file.path}" data-is-dir="${file.is_directory}">
        <div class="search-row-disk" title="${file.disk_name}" style="width:${state.searchColWidths.disk}px;">${file.disk_name}</div>
        <div class="search-row-path" title="${parentPath}" style="width:${state.searchColWidths.path}px;">${parentPath || '(루트)'}</div>
        <div class="search-row-file" style="width:${state.searchColWidths.file}px;">
          <span class="file-icon ${isFolder ? 'folder' : ''}" style="${iconColor}">
            ${isFolder ? `
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
              </svg>
            ` : `
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
            `}
          </span>
          <span title="${file.name}">${file.name}</span>
        </div>
        <div class="search-row-ext" style="width:${state.searchColWidths.sext}px;">${extText}</div>
        <div class="search-row-count" style="width:${state.searchColWidths.scount}px;">${fileCount.toLocaleString()}</div>
        <div class="search-row-size" style="width:${state.searchColWidths.ssize}px;">${sizeText}</div>
        <div class="search-row-date" style="width:${state.searchColWidths.sdate}px;">${formatDate(file.modified_date)}</div>
      </div>
    `;
  }).join('');
  
  // 헤더 컬럼 너비 적용
  applySearchColumnWidths();
  
  // 정렬 표시 업데이트
  updateSearchSortIndicators();
  
  // 정렬 헤더 이벤트 바인딩
  document.querySelectorAll('#search-list-header .sortable').forEach(col => {
    col.onclick = (e) => {
      // 리사이즈 핸들 클릭은 제외
      if (e.target.classList.contains('col-resize')) return;
      handleSearchSortClick(col.dataset.sort);
    };
  });
  
  // 검색 결과 클릭 이벤트
  elements.searchList.querySelectorAll('.search-row').forEach(row => {
    row.addEventListener('click', () => {
      elements.searchList.querySelectorAll('.search-row').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
    });
    
    row.addEventListener('dblclick', async () => {
      const diskId = parseInt(row.dataset.diskId);
      const path = row.dataset.path;
      const isDir = row.dataset.isDir === '1';
      
      // 해당 디스크 선택
      await selectDisk(diskId);
      closeSearchResults();
      
      if (isDir) {
        // 폴더면 해당 폴더로 이동
        selectFolder(path);
        renderFolderTree();
      } else {
        // 파일이면 상위 폴더로 이동
        const parentPath = path.split(/[\\\/]/).slice(0, -1).join('\\');
        selectFolder(parentPath);
        renderFolderTree();
      }
    });
  });
}

// 검색 결과 닫기
function closeSearchResults() {
  state.isSearchMode = false;
  state.searchResults = [];
  elements.searchInput.value = '';
  elements.searchResultsArea.style.display = 'none';
  
  if (state.currentDiskId) {
    elements.contentArea.style.display = 'flex';
  } else {
    elements.welcomeScreen.style.display = 'flex';
  }
}

// ==================== 중복 파일 찾기 ====================

// 중복 파일 찾기 모달 열기
function openDuplicatesModal() {
  elements.duplicatesModal.classList.add('show');
  
  // 현재 디스크 선택 여부에 따라 라디오 버튼 활성화
  if (state.currentDiskId) {
    elements.dupScopeDisk.disabled = false;
  } else {
    elements.dupScopeDisk.disabled = true;
    elements.dupScopeAll.checked = true;
  }
}

// 중복 파일 찾기 모달 닫기
function closeDuplicatesModal() {
  elements.duplicatesModal.classList.remove('show');
}

// 중복 파일 결과 모달 닫기
function closeDuplicatesResultModal() {
  elements.duplicatesResultModal.classList.remove('show');
}

// 중복 파일 찾기 실행
async function findDuplicates() {
  const scope = document.querySelector('input[name="dup-scope"]:checked').value;
  const minSize = parseInt(elements.dupMinSize.value) || 0;
  
  try {
    let duplicates = [];
    
    if (scope === 'all') {
      duplicates = await window.api.findDuplicatesAll(minSize);
    } else {
      if (!state.currentDiskId) {
        alert('디스크를 먼저 선택하세요.');
        return;
      }
      duplicates = await window.api.findDuplicatesDisk(state.currentDiskId, minSize);
    }
    
    closeDuplicatesModal();
    showDuplicatesResult(duplicates, scope);
    
  } catch (err) {
    console.error('Failed to find duplicates:', err);
    alert('중복 파일 검색 중 오류가 발생했습니다.');
  }
}

// 중복 파일 결과 표시
function showDuplicatesResult(duplicates, scope) {
  elements.duplicatesResultModal.classList.add('show');
  
  // 총 중복 파일 수와 낭비 용량 계산
  let totalFiles = 0;
  let wastedSize = 0;
  duplicates.forEach(d => {
    totalFiles += d.count;
    wastedSize += d.size * (d.count - 1); // 원본 제외
  });
  
  elements.dupResultSummary.textContent = 
    `${duplicates.length}개 그룹, ${totalFiles}개 파일, 낭비 용량: ${formatSizeReadable(wastedSize)}`;
  
  if (duplicates.length === 0) {
    elements.duplicatesList.innerHTML = `
      <div class="no-duplicates">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 12l2 2 4-4"/>
          <circle cx="12" cy="12" r="10"/>
        </svg>
        <p>중복 파일이 없습니다</p>
      </div>
    `;
    return;
  }
  
  elements.duplicatesList.innerHTML = duplicates.map((dup, index) => {
    const locations = scope === 'all' ? dup.disk_names : dup.paths;
    return `
      <div class="dup-row" data-index="${index}" data-name="${escapeHtml(dup.name)}" data-size="${dup.size}">
        <div class="dup-row-name" title="${escapeHtml(dup.name)}">${escapeHtml(dup.name)}</div>
        <div class="dup-row-size">${formatSize(dup.size)}</div>
        <div class="dup-row-count">${dup.count}개</div>
        <div class="dup-row-locations" title="${escapeHtml(locations)}">${escapeHtml(locations)}</div>
      </div>
      <div class="dup-detail" id="dup-detail-${index}" style="display: none;"></div>
    `;
  }).join('');
  
  // 클릭 이벤트 - 상세 정보 토글
  elements.duplicatesList.querySelectorAll('.dup-row').forEach(row => {
    row.addEventListener('click', async () => {
      const index = row.dataset.index;
      const fileName = row.dataset.name;
      const fileSize = parseInt(row.dataset.size);
      const detailEl = document.getElementById(`dup-detail-${index}`);
      
      if (row.classList.contains('expanded')) {
        row.classList.remove('expanded');
        detailEl.style.display = 'none';
      } else {
        // 다른 확장된 항목 닫기
        elements.duplicatesList.querySelectorAll('.dup-row.expanded').forEach(r => {
          r.classList.remove('expanded');
        });
        elements.duplicatesList.querySelectorAll('.dup-detail').forEach(d => {
          d.style.display = 'none';
        });
        
        row.classList.add('expanded');
        detailEl.style.display = 'block';
        
        // 상세 정보 로드
        const scope = document.querySelector('input[name="dup-scope"]:checked').value;
        const diskId = scope === 'disk' ? state.currentDiskId : null;
        const files = await window.api.getDuplicateFiles(fileName, fileSize, diskId);
        
        detailEl.innerHTML = files.map(file => `
          <div class="dup-detail-row">
            <div class="dup-detail-disk">${escapeHtml(file.disk_name)}</div>
            <div class="dup-detail-path" title="${escapeHtml(file.path)}">${escapeHtml(file.path)}</div>
          </div>
        `).join('');
      }
    });
  });
}

// HTML 이스케이프
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==================== 비밀번호 관리 ====================

let passwordMode = null; // 'check', 'set'

// 비밀번호 입력 화면 초기화
async function initPassword() {
  const hasPassword = await window.api.hasPassword();
  
  if (hasPassword) {
    // 비밀번호 있음 - 입력 요구
    passwordMode = 'check';
    elements.passwordTitle.textContent = '비밀번호 입력';
    elements.passwordDesc.textContent = '앱을 사용하려면 비밀번호를 입력하세요';
    elements.passwordConfirm.style.display = 'none';
    elements.passwordInput.value = '';
    elements.passwordError.textContent = '';
    elements.passwordInput.focus();
  } else {
    // 비밀번호 없음 - 설정 요구
    passwordMode = 'set';
    elements.passwordTitle.textContent = '비밀번호 설정';
    elements.passwordDesc.textContent = '앱을 보호하기 위한 비밀번호를 설정하세요 (선택사항)';
    elements.passwordConfirm.style.display = 'block';
    elements.passwordInput.value = '';
    elements.passwordConfirm.value = '';
    elements.passwordError.textContent = '';
    
    // Skip 버튼 추가
    elements.passwordSubmit.textContent = '건너뛰기';
    elements.passwordInput.focus();
  }
}

// 비밀번호 제출
async function submitPassword() {
  elements.passwordError.textContent = '';
  
  if (passwordMode === 'check') {
    // 비밀번호 확인
    const password = elements.passwordInput.value;
    
    if (!password) {
      elements.passwordError.textContent = '비밀번호를 입력하세요';
      return;
    }
    
    const isValid = await window.api.checkPassword(password);
    
    if (isValid) {
      // 비밀번호 맞음 - 앱 시작
      elements.passwordOverlay.style.display = 'none';
      await initApp();
    } else {
      elements.passwordError.textContent = '비밀번호가 틀립니다';
      elements.passwordInput.value = '';
      elements.passwordInput.focus();
    }
  } else {
    // 비밀번호 설정
    const password = elements.passwordInput.value;
    const confirm = elements.passwordConfirm.value;
    
    if (!password && !confirm) {
      // 건너뛰기
      elements.passwordOverlay.style.display = 'none';
      await initApp();
      return;
    }
    
    if (!password) {
      elements.passwordError.textContent = '비밀번호를 입력하세요';
      return;
    }
    
    if (password.length < 4) {
      elements.passwordError.textContent = '비밀번호는 최소 4자 이상이어야 합니다';
      return;
    }
    
    if (password !== confirm) {
      elements.passwordError.textContent = '비밀번호가 일치하지 않습니다';
      elements.passwordConfirm.value = '';
      elements.passwordConfirm.focus();
      return;
    }
    
    const success = await window.api.setPassword(password);
    
    if (success) {
      elements.passwordOverlay.style.display = 'none';
      await initApp();
    } else {
      elements.passwordError.textContent = '비밀번호 설정에 실패했습니다';
    }
  }
}

// 설정 모달 열기
async function openSettingsModal() {
  elements.settingsModal.classList.add('show');
  
  // 비밀번호 설정 여부에 따라 버튼 표시
  const hasPassword = await window.api.hasPassword();
  
  if (hasPassword) {
    elements.btnSetPassword.style.display = 'none';
    elements.btnChangePassword.style.display = 'inline-block';
    elements.btnRemovePassword.style.display = 'inline-block';
  } else {
    elements.btnSetPassword.style.display = 'inline-block';
    elements.btnChangePassword.style.display = 'none';
    elements.btnRemovePassword.style.display = 'none';
  }
}

// 설정 모달 닫기
function closeSettingsModal() {
  elements.settingsModal.classList.remove('show');
}

// 비밀번호 관리 모달 열기
function openPasswordManageModal(mode) {
  elements.passwordManageModal.classList.add('show');
  
  if (mode === 'set') {
    elements.passwordManageTitle.textContent = '비밀번호 설정';
    elements.oldPasswordGroup.style.display = 'none';
  } else if (mode === 'change') {
    elements.passwordManageTitle.textContent = '비밀번호 변경';
    elements.oldPasswordGroup.style.display = 'block';
  }
  
  elements.oldPasswordInput.value = '';
  elements.newPasswordInput.value = '';
  elements.confirmPasswordInput.value = '';
  elements.passwordManageError.textContent = '';
  elements.passwordManageModal.dataset.mode = mode;
  
  if (mode === 'set') {
    elements.newPasswordInput.focus();
  } else {
    elements.oldPasswordInput.focus();
  }
}

// 비밀번호 관리 모달 닫기
function closePasswordManageModal() {
  elements.passwordManageModal.classList.remove('show');
}

// 비밀번호 저장
async function savePassword() {
  const mode = elements.passwordManageModal.dataset.mode;
  const oldPassword = elements.oldPasswordInput.value;
  const newPassword = elements.newPasswordInput.value;
  const confirmPassword = elements.confirmPasswordInput.value;
  
  elements.passwordManageError.textContent = '';
  
  if (!newPassword) {
    elements.passwordManageError.textContent = '새 비밀번호를 입력하세요';
    return;
  }
  
  if (newPassword.length < 4) {
    elements.passwordManageError.textContent = '비밀번호는 최소 4자 이상이어야 합니다';
    return;
  }
  
  if (newPassword !== confirmPassword) {
    elements.passwordManageError.textContent = '비밀번호가 일치하지 않습니다';
    elements.confirmPasswordInput.value = '';
    elements.confirmPasswordInput.focus();
    return;
  }
  
  let result;
  
  if (mode === 'set') {
    result = await window.api.setPassword(newPassword);
    if (result) {
      alert('비밀번호가 설정되었습니다');
      closePasswordManageModal();
      closeSettingsModal();
    } else {
      elements.passwordManageError.textContent = '비밀번호 설정에 실패했습니다';
    }
  } else if (mode === 'change') {
    if (!oldPassword) {
      elements.passwordManageError.textContent = '현재 비밀번호를 입력하세요';
      return;
    }
    
    result = await window.api.changePassword(oldPassword, newPassword);
    
    if (result.success) {
      alert('비밀번호가 변경되었습니다');
      closePasswordManageModal();
      closeSettingsModal();
    } else {
      elements.passwordManageError.textContent = result.error || '비밀번호 변경에 실패했습니다';
    }
  }
}

// 비밀번호 제거
async function removePassword() {
  const password = prompt('비밀번호를 입력하세요');
  
  if (password === null) return; // 취소
  
  const result = await window.api.removePassword(password);
  
  if (result.success) {
    alert('비밀번호가 제거되었습니다');
    closeSettingsModal();
  } else {
    alert(result.error || '비밀번호 제거에 실패했습니다');
  }
}

// 앱 초기화 (비밀번호 확인 후)
async function initApp() {
  initEventListeners();
  await loadDisks();
  setStatus('준비');
}

// 파일 리스트 렌더링
function renderFileList() {
  if (state.files.length === 0) {
    elements.fileList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
        </svg>
        <p>이 폴더는 비어 있습니다</p>
      </div>
    `;
    elements.fileCountLabel.textContent = '';
    return;
  }
  
  // 파일 정렬
  const sortedFiles = sortFiles(state.files);
  
  const folders = state.files.filter(f => f.is_directory);
  const files = state.files.filter(f => !f.is_directory);
  
  elements.fileCountLabel.textContent = `(폴더 ${folders.length}, 파일 ${files.length})`;
  
  elements.fileList.innerHTML = sortedFiles.map(file => {
    const isFolder = file.is_directory;
    const iconColor = isFolder ? '' : `color: ${getFileIconColor(file.extension)};`;
    const sizeText = formatSize(file.size);
    const fileCount = isFolder ? (file.file_count || 0) : 1;
    const extText = isFolder ? '폴더' : (file.extension || '-').replace('.', '').toUpperCase();
    
    return `
      <div class="file-row ${isFolder ? 'folder' : ''}" data-path="${file.path}" data-is-dir="${file.is_directory}">
        <div class="file-row-icon ${isFolder ? 'folder' : ''}" style="width:32px; ${iconColor}">
          ${isFolder ? `
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
            </svg>
          ` : `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
          `}
        </div>
        <div class="file-row-name" title="${file.name}" style="width:${state.colWidths.name}px;">${file.name}</div>
        <div class="file-row-ext" style="width:${state.colWidths.ext}px;">${extText}</div>
        <div class="file-row-count" style="width:${state.colWidths.count}px;">${fileCount.toLocaleString()}</div>
        <div class="file-row-size" style="width:${state.colWidths.size}px;">${sizeText}</div>
        <div class="file-row-date" style="width:${state.colWidths.date}px;">${formatDate(file.modified_date)}</div>
      </div>
    `;
  }).join('');
  
  // 헤더 컬럼 너비 적용
  applyFileColumnWidths();
  
  // 정렬 표시 업데이트
  updateSortIndicators();
  
  // 정렬 헤더 이벤트 바인딩
  document.querySelectorAll('.file-list-header .sortable').forEach(col => {
    col.onclick = (e) => {
      // 리사이즈 핸들 클릭은 제외
      if (e.target.classList.contains('col-resize')) return;
      handleSortClick(col.dataset.sort);
    };
  });
  
  // 파일 이벤트 바인딩
  elements.fileList.querySelectorAll('.file-row').forEach(row => {
    row.addEventListener('dblclick', () => {
      const isDir = row.dataset.isDir === '1';
      const path = row.dataset.path;
      
      if (isDir) {
        // 폴더면 트리에서도 확장하고 선택
        state.expandedFolders.add(state.currentPath);
        selectFolder(path);
        renderFolderTree();
      }
    });
    
    row.addEventListener('click', () => {
      elements.fileList.querySelectorAll('.file-row').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
    });
  });
}

// 브레드크럼 업데이트
function updateBreadcrumb() {
  const disk = state.disks.find(d => d.id === state.currentDiskId);
  const rootName = disk ? disk.name : '홈';
  const parts = state.currentPath ? state.currentPath.split(/[\\\/]/) : [];
  
  let html = `<span class="breadcrumb-item home" data-path="">${rootName}</span>`;
  
  let currentPath = '';
  parts.forEach((part, index) => {
    html += `<span class="breadcrumb-separator">›</span>`;
    currentPath += (currentPath ? '\\' : '') + part;
    
    const isLast = index === parts.length - 1;
    html += `<span class="breadcrumb-item ${isLast ? 'current' : ''}" data-path="${currentPath}">${part}</span>`;
  });
  
  elements.breadcrumb.innerHTML = html;
  
  // 이벤트 바인딩
  elements.breadcrumb.querySelectorAll('.breadcrumb-item').forEach(item => {
    item.addEventListener('click', () => {
      const path = item.dataset.path;
      selectFolder(path);
      renderFolderTree();
    });
  });
}

// 상태 업데이트
function updateStatus() {
  const folders = state.files.filter(f => f.is_directory).length;
  const files = state.files.filter(f => !f.is_directory).length;
  const totalSize = state.files.filter(f => !f.is_directory).reduce((sum, f) => sum + (f.size || 0), 0);
  
  elements.statusCount.textContent = `폴더 ${folders}개, 파일 ${files}개 (${formatSize(totalSize)})`;
  elements.statusText.textContent = '준비';
}

function setStatus(text) {
  elements.statusText.textContent = text;
}

// 디스크 삭제
async function deleteDisk(diskId) {
  const disk = state.disks.find(d => d.id === diskId);
  if (!disk) return;
  
  if (!confirm(`"${disk.name}" 디스크 정보를 삭제하시겠습니까?\n(실제 파일은 삭제되지 않습니다)`)) {
    return;
  }
  
  try {
    await window.api.deleteDisk(diskId);
    
    if (state.currentDiskId === diskId) {
      state.currentDiskId = null;
      state.currentPath = '';
      elements.diskInfoPanel.style.display = 'none';
      elements.welcomeScreen.style.display = 'flex';
      elements.contentArea.style.display = 'none';
    }
    
    await loadDisks();
    setStatus('디스크 삭제 완료');
  } catch (err) {
    console.error('Delete failed:', err);
    alert('삭제 실패: ' + err);
  }
}

// 통계 표시
async function showStats(diskId) {
  try {
    const stats = await window.api.getExtensionStats(diskId);
    
    if (stats.length === 0) {
      elements.statsContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted);">통계 데이터가 없습니다</p>';
    } else {
      const maxSize = Math.max(...stats.map(s => s.total_size));
      
      elements.statsContainer.innerHTML = stats.map(stat => `
        <div class="stats-row">
          <span class="stats-ext">${stat.extension || '(없음)'}</span>
          <div class="stats-bar">
            <div class="stats-bar-fill" style="width: ${(stat.total_size / maxSize * 100).toFixed(1)}%"></div>
          </div>
          <span class="stats-size">${formatSize(stat.total_size)} (${stat.count}개)</span>
        </div>
      `).join('');
    }
    
    elements.statsModal.classList.add('show');
  } catch (err) {
    console.error('Stats failed:', err);
  }
}

// 스캔 모달 열기
function openScanModal() {
  elements.inputDiskName.value = '';
  elements.inputFolderPath.value = '';
  elements.scanProgress.style.display = 'none';
  elements.btnStartScan.disabled = false;
  elements.scanModal.classList.add('show');
}

// 스캔 모달 닫기
function closeScanModal() {
  elements.scanModal.classList.remove('show');
}

// 스캔 시작
async function startScan() {
  const diskName = elements.inputDiskName.value.trim();
  const folderPath = elements.inputFolderPath.value.trim();
  
  if (!diskName) {
    alert('디스크 이름을 입력하세요');
    return;
  }
  
  if (!folderPath) {
    alert('스캔할 폴더를 선택하세요');
    return;
  }
  
  elements.btnStartScan.disabled = true;
  elements.scanProgress.style.display = 'block';
  elements.progressText.textContent = '스캔 중...';
  
  try {
    const result = await window.api.scanDisk(folderPath, diskName);
    
    elements.progressText.textContent = `완료! ${result.fileCount.toLocaleString()}개 파일 (${formatSize(result.totalSize)})`;
    
    setTimeout(() => {
      closeScanModal();
      loadDisks();
      selectDisk(result.diskId);
    }, 1000);
    
  } catch (err) {
    console.error('Scan failed:', err);
    alert('스캔 실패: ' + err);
    elements.btnStartScan.disabled = false;
    elements.scanProgress.style.display = 'none';
  }
}

// 리사이즈 핸들 기능
function initResizeHandle() {
  let isResizing = false;
  let startX = 0;
  let startWidth = 0;
  
  elements.resizeHandle.addEventListener('mousedown', (e) => {
    isResizing = true;
    startX = e.clientX;
    startWidth = elements.folderTreePanel.offsetWidth;
    elements.resizeHandle.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    
    const diff = e.clientX - startX;
    const newWidth = Math.max(200, Math.min(500, startWidth + diff));
    elements.folderTreePanel.style.width = newWidth + 'px';
  });
  
  document.addEventListener('mouseup', () => {
    if (isResizing) {
      isResizing = false;
      elements.resizeHandle.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  });
}

// 컬럼 리사이즈 기능 초기화
function initColumnResize() {
  let isResizing = false;
  let currentCol = null;
  let startX = 0;
  let startWidth = 0;
  let isSearchCol = false;
  
  // 파일 리스트 컬럼 리사이즈
  document.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('col-resize')) {
      isResizing = true;
      currentCol = e.target.dataset.col;
      startX = e.clientX;
      
      // 검색 결과인지 파일 리스트인지 구분
      isSearchCol = e.target.closest('.search-list-header') !== null;
      
      if (isSearchCol) {
        startWidth = state.searchColWidths[currentCol] || 100;
      } else {
        startWidth = state.colWidths[currentCol] || 100;
      }
      
      e.target.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
      e.stopPropagation();
    }
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    
    const diff = e.clientX - startX;
    const newWidth = Math.max(50, startWidth + diff);
    
    if (isSearchCol) {
      state.searchColWidths[currentCol] = newWidth;
      applySearchColumnWidths();
    } else {
      state.colWidths[currentCol] = newWidth;
      applyFileColumnWidths();
    }
  });
  
  document.addEventListener('mouseup', () => {
    if (isResizing) {
      isResizing = false;
      document.querySelectorAll('.col-resize.dragging').forEach(el => {
        el.classList.remove('dragging');
      });
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      currentCol = null;
    }
  });
}

// 파일 리스트 컬럼 너비 적용
function applyFileColumnWidths() {
  const header = document.getElementById('file-list-header');
  const rows = document.querySelectorAll('#file-list .file-row');
  
  if (header) {
    const cols = header.querySelectorAll('.col-header');
    cols.forEach(col => {
      const colName = col.dataset.col;
      if (colName && state.colWidths[colName]) {
        col.style.width = state.colWidths[colName] + 'px';
      }
    });
  }
  
  rows.forEach(row => {
    const cells = row.querySelectorAll('div');
    if (cells.length >= 6) {
      cells[1].style.width = state.colWidths.name + 'px';
      cells[2].style.width = state.colWidths.ext + 'px';
      cells[3].style.width = state.colWidths.count + 'px';
      cells[4].style.width = state.colWidths.size + 'px';
      cells[5].style.width = state.colWidths.date + 'px';
    }
  });
}

// 검색 결과 컬럼 너비 적용
function applySearchColumnWidths() {
  const header = document.getElementById('search-list-header');
  const rows = document.querySelectorAll('#search-list .search-row');
  
  if (header) {
    const cols = header.querySelectorAll('.col-header');
    cols.forEach(col => {
      const colName = col.dataset.col;
      if (colName && state.searchColWidths[colName]) {
        col.style.width = state.searchColWidths[colName] + 'px';
      }
    });
  }
  
  rows.forEach(row => {
    const cells = row.querySelectorAll('div');
    if (cells.length >= 7) {
      cells[0].style.width = state.searchColWidths.disk + 'px';
      cells[1].style.width = state.searchColWidths.path + 'px';
      cells[2].style.width = state.searchColWidths.file + 'px';
      cells[3].style.width = state.searchColWidths.sext + 'px';
      cells[4].style.width = state.searchColWidths.scount + 'px';
      cells[5].style.width = state.searchColWidths.ssize + 'px';
      cells[6].style.width = state.searchColWidths.sdate + 'px';
    }
  });
}

// 이벤트 리스너 등록
function initEventListeners() {
  // 스캔 버튼
  elements.btnScan.addEventListener('click', openScanModal);
  elements.btnScanWelcome.addEventListener('click', openScanModal);
  
  // 모달 닫기
  elements.btnCloseModal.addEventListener('click', closeScanModal);
  elements.btnCancelScan.addEventListener('click', closeScanModal);
  elements.btnCloseStats.addEventListener('click', () => {
    elements.statsModal.classList.remove('show');
  });
  
  // 폴더 선택
  elements.btnBrowse.addEventListener('click', async () => {
    const path = await window.api.selectFolder();
    if (path) {
      elements.inputFolderPath.value = path;
      if (!elements.inputDiskName.value) {
        const folderName = path.split(/[\\\/]/).pop() || path.charAt(0) + ' 드라이브';
        elements.inputDiskName.value = folderName;
      }
    }
  });
  
  // 스캔 시작
  elements.btnStartScan.addEventListener('click', startScan);
  
  // 검색 - 엔터 키로 실행
  elements.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      executeSearch(e.target.value);
    }
  });
  
  // 검색 결과 닫기
  elements.btnCloseSearch.addEventListener('click', closeSearchResults);
  
  // 스캔 진행상황 리스너
  window.api.onScanProgress((data) => {
    elements.progressText.textContent = `스캔 중... ${data.count.toLocaleString()}개 파일`;
  });
  
  // 모달 외부 클릭시 닫기
  elements.scanModal.addEventListener('click', (e) => {
    if (e.target === elements.scanModal) {
      closeScanModal();
    }
  });
  
  elements.statsModal.addEventListener('click', (e) => {
    if (e.target === elements.statsModal) {
      elements.statsModal.classList.remove('show');
    }
  });
  
  // 중복 파일 찾기
  elements.btnFindDuplicates.addEventListener('click', openDuplicatesModal);
  elements.btnCloseDuplicates.addEventListener('click', closeDuplicatesModal);
  elements.btnCancelDuplicates.addEventListener('click', closeDuplicatesModal);
  elements.btnStartDuplicates.addEventListener('click', findDuplicates);
  elements.btnCloseDupResult.addEventListener('click', closeDuplicatesResultModal);
  
  elements.duplicatesModal.addEventListener('click', (e) => {
    if (e.target === elements.duplicatesModal) {
      closeDuplicatesModal();
    }
  });
  
  elements.duplicatesResultModal.addEventListener('click', (e) => {
    if (e.target === elements.duplicatesResultModal) {
      closeDuplicatesResultModal();
    }
  });
  
  // 설정 및 비밀번호
  elements.btnSettings.addEventListener('click', openSettingsModal);
  elements.btnCloseSettings.addEventListener('click', closeSettingsModal);
  elements.settingsModal.addEventListener('click', (e) => {
    if (e.target === elements.settingsModal) {
      closeSettingsModal();
    }
  });
  
  elements.btnSetPassword.addEventListener('click', () => openPasswordManageModal('set'));
  elements.btnChangePassword.addEventListener('click', () => openPasswordManageModal('change'));
  elements.btnRemovePassword.addEventListener('click', removePassword);
  
  elements.btnClosePasswordManage.addEventListener('click', closePasswordManageModal);
  elements.btnCancelPasswordManage.addEventListener('click', closePasswordManageModal);
  elements.btnSavePassword.addEventListener('click', savePassword);
  
  elements.passwordManageModal.addEventListener('click', (e) => {
    if (e.target === elements.passwordManageModal) {
      closePasswordManageModal();
    }
  });
  
  // 비밀번호 입력 (앱 시작)
  elements.passwordSubmit.addEventListener('click', submitPassword);
  elements.passwordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      if (elements.passwordConfirm.style.display === 'none') {
        submitPassword();
      } else {
        elements.passwordConfirm.focus();
      }
    }
  });
  elements.passwordConfirm.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      submitPassword();
    }
  });
  
  // 키보드 단축키
  document.addEventListener('keydown', (e) => {
    // ESC로 모달/검색 결과 닫기
    if (e.key === 'Escape') {
      if (state.isSearchMode) {
        closeSearchResults();
      } else {
        closeScanModal();
        closeDuplicatesModal();
        closeDuplicatesResultModal();
        closeSettingsModal();
        closePasswordManageModal();
        elements.statsModal.classList.remove('show');
      }
    }
    
    // Backspace로 상위 폴더 이동
    if (e.key === 'Backspace' && state.currentPath && document.activeElement.tagName !== 'INPUT' && !state.isSearchMode) {
      e.preventDefault();
      const parts = state.currentPath.split(/[\\\/]/);
      parts.pop();
      selectFolder(parts.join('\\'));
      renderFolderTree();
    }
  });
  
  // 리사이즈 핸들
  initResizeHandle();
  
  // 컬럼 리사이즈
  initColumnResize();
}

// 초기화
document.addEventListener('DOMContentLoaded', async () => {
  await initPassword();
});
