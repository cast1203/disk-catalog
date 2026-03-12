const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // 폴더 선택
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  
  // 드라이브 목록
  getDrives: () => ipcRenderer.invoke('get-drives'),
  
  // 디스크 스캔
  scanDisk: (folderPath, diskName) => ipcRenderer.invoke('scan-disk', folderPath, diskName),
  
  // 저장된 디스크 목록
  getDisks: () => ipcRenderer.invoke('get-disks'),
  
  // 디스크 삭제
  deleteDisk: (diskId) => ipcRenderer.invoke('delete-disk', diskId),
  
  // 폴더 목록 조회 (트리용)
  getFolders: (diskId) => ipcRenderer.invoke('get-folders', diskId),
  
  // 파일 목록 조회
  getFiles: (diskId, parentPath) => ipcRenderer.invoke('get-files', diskId, parentPath),
  
  // 파일 검색 - 전체 디스크
  searchAll: (keyword) => ipcRenderer.invoke('search-all', keyword),
  
  // 파일 검색 - 특정 디스크
  searchDisk: (diskId, keyword) => ipcRenderer.invoke('search-disk', diskId, keyword),
  
  // 파일 검색 - 현재 폴더
  searchFolder: (diskId, folderPath, keyword) => ipcRenderer.invoke('search-folder', diskId, folderPath, keyword),
  
  // 확장자 통계
  getExtensionStats: (diskId) => ipcRenderer.invoke('get-extension-stats', diskId),
  
  // 중복 파일 찾기 - 전체 디스크
  findDuplicatesAll: (minSize) => ipcRenderer.invoke('find-duplicates-all', minSize),
  
  // 중복 파일 찾기 - 특정 디스크
  findDuplicatesDisk: (diskId, minSize) => ipcRenderer.invoke('find-duplicates-disk', diskId, minSize),
  
  // 중복 파일 상세 정보
  getDuplicateFiles: (fileName, fileSize, diskId) => ipcRenderer.invoke('get-duplicate-files', fileName, fileSize, diskId),
  
  // 디스크 정보
  getDiskInfo: (diskId) => ipcRenderer.invoke('get-disk-info', diskId),
  
  // 폴더 크기
  getFolderSize: (diskId, folderPath) => ipcRenderer.invoke('get-folder-size', diskId, folderPath),
  
  // 비밀번호 관리
  hasPassword: () => ipcRenderer.invoke('has-password'),
  checkPassword: (password) => ipcRenderer.invoke('check-password', password),
  setPassword: (password) => ipcRenderer.invoke('set-password', password),
  changePassword: (oldPassword, newPassword) => ipcRenderer.invoke('change-password', oldPassword, newPassword),
  removePassword: (password) => ipcRenderer.invoke('remove-password', password),
  
  // 스캔 진행상황 리스너
  onScanProgress: (callback) => {
    ipcRenderer.on('scan-progress', (event, data) => callback(data));
  }
});
