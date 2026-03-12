const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const initSqlJs = require('sql.js');

// DB 경로 설정
const DB_DIR = 'C:\\Database';
const DB_PATH = path.join(DB_DIR, 'disk_catalog.db');
const CONFIG_PATH = path.join(DB_DIR, 'app_config.json');

let db = null;
let SQL = null;
let mainWindow = null;

// 드라이브 용량 정보 가져오기 (Windows)
function getDriveInfo(driveLetter) {
  try {
    const result = execSync(
      `wmic logicaldisk where "DeviceID='${driveLetter}:'" get Size,FreeSpace /format:csv`,
      { encoding: 'utf8' }
    );
    
    const lines = result.trim().split('\n').filter(line => line.trim());
    if (lines.length >= 2) {
      const values = lines[1].split(',');
      if (values.length >= 3) {
        return {
          freeSpace: parseInt(values[1]) || 0,
          totalSize: parseInt(values[2]) || 0
        };
      }
    }
  } catch (err) {
    console.log('Failed to get drive info:', err.message);
  }
  return { freeSpace: 0, totalSize: 0 };
}

// DB 저장
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// ==================== 비밀번호 관리 ====================

// 비밀번호 해시 생성
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// 설정 파일 읽기
function readConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = fs.readFileSync(CONFIG_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to read config:', err);
  }
  return {};
}

// 설정 파일 저장
function saveConfig(config) {
  try {
    // DB 폴더 생성 (없으면)
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    return true;
  } catch (err) {
    console.error('Failed to save config:', err);
    return false;
  }
}

// 비밀번호 설정 여부 확인
function hasPassword() {
  const config = readConfig();
  return !!config.passwordHash;
}

// 비밀번호 검증
function checkPassword(password) {
  const config = readConfig();
  if (!config.passwordHash) {
    return true; // 비밀번호 설정 안됨
  }
  const hash = hashPassword(password);
  return hash === config.passwordHash;
}

// 비밀번호 설정
function setPassword(password) {
  const config = readConfig();
  config.passwordHash = hashPassword(password);
  return saveConfig(config);
}

// 비밀번호 제거
function removePassword() {
  const config = readConfig();
  delete config.passwordHash;
  return saveConfig(config);
}

// DB 초기화
async function initDatabase() {
  // DB 폴더 생성
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  // sql.js 초기화
  SQL = await initSqlJs();
  
  // 기존 DB 파일 로드 또는 새로 생성
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }
  
  // 테이블 생성
  db.run(`
    CREATE TABLE IF NOT EXISTS disks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      label TEXT,
      total_size INTEGER,
      scan_date TEXT,
      drive_letter TEXT,
      disk_total_size INTEGER DEFAULT 0,
      disk_free_size INTEGER DEFAULT 0
    )
  `);
  
  db.run(`
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      disk_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      path TEXT NOT NULL,
      is_directory INTEGER DEFAULT 0,
      size INTEGER DEFAULT 0,
      modified_date TEXT,
      extension TEXT,
      parent_path TEXT,
      FOREIGN KEY (disk_id) REFERENCES disks(id) ON DELETE CASCADE
    )
  `);
  
  db.run(`CREATE INDEX IF NOT EXISTS idx_files_disk_id ON files(disk_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_files_parent_path ON files(disk_id, parent_path)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_files_extension ON files(disk_id, extension)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_files_is_directory ON files(disk_id, is_directory)`);
  
  saveDatabase();
  console.log('Database initialized at:', DB_PATH);
}

// 쿼리 결과를 객체 배열로 변환
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
}

// 단일 결과 조회
function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

// 윈도우 생성
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.ico'),
    show: false,
    backgroundColor: '#0f0f1a'  // 배경색 미리 설정하여 깜빡임 방지
  });

  mainWindow.loadFile('index.html');
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();  // 먼저 최대화
    mainWindow.show();      // 그 다음 표시
  });
}

// 드라이브 목록 가져오기 (Windows)
function getAvailableDrives() {
  const drives = [];
  
  for (let i = 65; i <= 90; i++) {
    const letter = String.fromCharCode(i);
    const drivePath = `${letter}:\\`;
    
    try {
      if (fs.existsSync(drivePath)) {
        const stats = fs.statSync(drivePath);
        if (stats) {
          drives.push({
            letter: letter,
            path: drivePath
          });
        }
      }
    } catch (err) {
      // 접근 불가 드라이브 무시
    }
  }
  
  return drives;
}

// 폴더 선택 다이얼로그
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// 사용 가능한 드라이브 목록
ipcMain.handle('get-drives', () => {
  return getAvailableDrives();
});

// 디스크 스캔
ipcMain.handle('scan-disk', async (event, folderPath, diskName) => {
  return new Promise((resolve, reject) => {
    try {
      const driveLetter = folderPath.charAt(0).toUpperCase();
      let totalSize = 0;
      let fileCount = 0;
      const files = [];
      
      // 재귀적 스캔 함수
      function scanDirectory(dirPath, depth = 0) {
        try {
          const items = fs.readdirSync(dirPath);
          
          for (const item of items) {
            const fullPath = path.join(dirPath, item);
            const relativePath = fullPath.replace(folderPath, '').replace(/^[\\\/]/, '');
            const parentPath = path.dirname(relativePath) || '';
            
            try {
              const stats = fs.statSync(fullPath);
              const isDir = stats.isDirectory();
              const ext = isDir ? '' : path.extname(item).toLowerCase();
              
              files.push({
                name: item,
                path: relativePath,
                is_directory: isDir ? 1 : 0,
                size: isDir ? 0 : stats.size,
                modified_date: stats.mtime.toISOString(),
                extension: ext,
                parent_path: parentPath === '.' ? '' : parentPath
              });
              
              if (!isDir) {
                totalSize += stats.size;
              }
              
              fileCount++;
              
              // 진행상황 전송 (매 1000개마다)
              if (fileCount % 1000 === 0) {
                mainWindow.webContents.send('scan-progress', {
                  count: fileCount,
                  currentPath: relativePath
                });
              }
              
              // 디렉토리면 재귀 스캔
              if (isDir) {
                scanDirectory(fullPath, depth + 1);
              }
            } catch (err) {
              console.log('Cannot access:', fullPath);
            }
          }
        } catch (err) {
          console.log('Cannot read directory:', dirPath);
        }
      }
      
      // 스캔 시작
      scanDirectory(folderPath);
      
      // 드라이브 용량 정보 가져오기
      const driveInfo = getDriveInfo(driveLetter);
      
      // DB에 저장
      db.run(
        `INSERT INTO disks (name, label, total_size, scan_date, drive_letter, disk_total_size, disk_free_size) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [diskName, diskName, totalSize, new Date().toISOString(), driveLetter, driveInfo.totalSize, driveInfo.freeSpace]
      );
      
      const diskId = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];
      
      // 파일 일괄 삽입
      const insertStmt = db.prepare(
        `INSERT INTO files (disk_id, name, path, is_directory, size, modified_date, extension, parent_path)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      
      for (const file of files) {
        insertStmt.run([
          diskId,
          file.name,
          file.path,
          file.is_directory,
          file.size,
          file.modified_date,
          file.extension,
          file.parent_path
        ]);
      }
      insertStmt.free();
      
      // DB 저장
      saveDatabase();
      
      resolve({
        success: true,
        diskId: diskId,
        fileCount: files.length,
        totalSize: totalSize
      });
      
    } catch (err) {
      reject(err.message);
    }
  });
});

// 저장된 디스크 목록 조회
ipcMain.handle('get-disks', () => {
  return queryAll(`
    SELECT d.*, 
           (SELECT COUNT(*) FROM files WHERE disk_id = d.id) as file_count,
           (SELECT SUM(size) FROM files WHERE disk_id = d.id AND is_directory = 0) as used_size
    FROM disks d
    ORDER BY d.scan_date DESC
  `);
});

// 디스크 삭제
ipcMain.handle('delete-disk', (event, diskId) => {
  db.run('DELETE FROM files WHERE disk_id = ?', [diskId]);
  db.run('DELETE FROM disks WHERE id = ?', [diskId]);
  saveDatabase();
  return { success: true };
});

// 폴더 목록만 조회 (트리용)
ipcMain.handle('get-folders', (event, diskId) => {
  return queryAll(
    `SELECT id, name, path, parent_path FROM files 
     WHERE disk_id = ? AND is_directory = 1
     ORDER BY path ASC`,
    [diskId]
  );
});

// 특정 경로의 파일/폴더 목록 조회 (폴더는 하위 전체 용량 계산)
ipcMain.handle('get-files', (event, diskId, parentPath) => {
  const files = queryAll(
    `SELECT * FROM files 
     WHERE disk_id = ? AND parent_path = ?
     ORDER BY is_directory DESC, name ASC`,
    [diskId, parentPath || '']
  );
  
  // 폴더인 경우 하위 전체 용량 계산
  for (const file of files) {
    if (file.is_directory) {
      const folderPath = file.path;
      // 해당 폴더 경로로 시작하는 모든 파일의 용량 합계
      const result = queryOne(
        `SELECT SUM(size) as total_size, COUNT(*) as file_count
         FROM files 
         WHERE disk_id = ? AND is_directory = 0 AND (path LIKE ? OR path LIKE ?)`,
        [diskId, folderPath + '\\%', folderPath + '/%']
      );
      file.size = result?.total_size || 0;
      file.file_count = result?.file_count || 0;
    }
  }
  
  return files;
});

// 와일드카드 패턴을 SQL LIKE 패턴으로 변환
function convertWildcardToLike(keyword) {
  // 와일드카드 문자가 있는지 확인
  const hasWildcard = keyword.includes('*') || keyword.includes('?');
  
  if (hasWildcard) {
    // SQL 특수문자 이스케이프 (%, _, [)
    let pattern = keyword
      .replace(/%/g, '\\%')
      .replace(/_/g, '\\_')
      .replace(/\[/g, '\\[');
    
    // 와일드카드 변환: * → %, ? → _
    pattern = pattern
      .replace(/\*/g, '%')
      .replace(/\?/g, '_');
    
    return pattern;
  } else {
    // 와일드카드 없으면 부분 검색
    return `%${keyword}%`;
  }
}

// 파일 검색 - 전체 디스크 (폴더는 하위 전체 용량 계산)
ipcMain.handle('search-all', (event, keyword) => {
  const searchPattern = convertWildcardToLike(keyword);
  
  const files = queryAll(
    `SELECT f.*, d.name as disk_name 
     FROM files f
     JOIN disks d ON f.disk_id = d.id
     WHERE f.name LIKE ? ESCAPE '\\'
     ORDER BY d.name ASC, f.is_directory DESC, f.name ASC
     LIMIT 1000`,
    [searchPattern]
  );
  
  // 폴더인 경우 하위 전체 용량 계산
  for (const file of files) {
    if (file.is_directory) {
      const folderPath = file.path;
      const result = queryOne(
        `SELECT SUM(size) as total_size, COUNT(*) as file_count
         FROM files 
         WHERE disk_id = ? AND is_directory = 0 AND (path LIKE ? OR path LIKE ?)`,
        [file.disk_id, folderPath + '\\%', folderPath + '/%']
      );
      file.size = result?.total_size || 0;
      file.file_count = result?.file_count || 0;
    } else {
      file.file_count = 1;
    }
  }
  
  return files;
});

// 파일 검색 - 특정 디스크 (폴더는 하위 전체 용량 계산)
ipcMain.handle('search-disk', (event, diskId, keyword) => {
  const searchPattern = convertWildcardToLike(keyword);
  
  const files = queryAll(
    `SELECT f.*, d.name as disk_name 
     FROM files f
     JOIN disks d ON f.disk_id = d.id
     WHERE f.disk_id = ? AND f.name LIKE ? ESCAPE '\\'
     ORDER BY f.is_directory DESC, f.name ASC
     LIMIT 1000`,
    [diskId, searchPattern]
  );
  
  // 폴더인 경우 하위 전체 용량 계산
  for (const file of files) {
    if (file.is_directory) {
      const folderPath = file.path;
      const result = queryOne(
        `SELECT SUM(size) as total_size, COUNT(*) as file_count
         FROM files 
         WHERE disk_id = ? AND is_directory = 0 AND (path LIKE ? OR path LIKE ?)`,
        [diskId, folderPath + '\\%', folderPath + '/%']
      );
      file.size = result?.total_size || 0;
      file.file_count = result?.file_count || 0;
    } else {
      file.file_count = 1;
    }
  }
  
  return files;
});

// 파일 검색 - 현재 폴더 내 (폴더는 하위 전체 용량 계산)
ipcMain.handle('search-folder', (event, diskId, folderPath, keyword) => {
  const searchPattern = convertWildcardToLike(keyword);
  const pathPattern = folderPath ? folderPath + '\\%' : '%';
  const pathPattern2 = folderPath ? folderPath + '/%' : '%';
  
  const files = queryAll(
    `SELECT f.*, d.name as disk_name 
     FROM files f
     JOIN disks d ON f.disk_id = d.id
     WHERE f.disk_id = ? AND f.name LIKE ? ESCAPE '\\'
     AND (f.path LIKE ? OR f.path LIKE ? OR f.parent_path = ?)
     ORDER BY f.is_directory DESC, f.name ASC
     LIMIT 1000`,
    [diskId, searchPattern, pathPattern, pathPattern2, folderPath || '']
  );
  
  // 폴더인 경우 하위 전체 용량 계산
  for (const file of files) {
    if (file.is_directory) {
      const filePath = file.path;
      const result = queryOne(
        `SELECT SUM(size) as total_size, COUNT(*) as file_count
         FROM files 
         WHERE disk_id = ? AND is_directory = 0 AND (path LIKE ? OR path LIKE ?)`,
        [diskId, filePath + '\\%', filePath + '/%']
      );
      file.size = result?.total_size || 0;
      file.file_count = result?.file_count || 0;
    } else {
      file.file_count = 1;
    }
  }
  
  return files;
});

// 확장자별 통계
ipcMain.handle('get-extension-stats', (event, diskId) => {
  return queryAll(
    `SELECT extension, COUNT(*) as count, SUM(size) as total_size
     FROM files 
     WHERE disk_id = ? AND is_directory = 0 AND extension != ''
     GROUP BY extension
     ORDER BY total_size DESC
     LIMIT 20`,
    [diskId]
  );
});

// 중복 파일 찾기 - 전체 디스크
ipcMain.handle('find-duplicates-all', (event, minSize) => {
  const duplicates = queryAll(
    `SELECT f.name, f.size, COUNT(*) as count,
            GROUP_CONCAT(DISTINCT d.name) as disk_names
     FROM files f
     JOIN disks d ON f.disk_id = d.id
     WHERE f.is_directory = 0 AND f.size >= ?
     GROUP BY f.name, f.size
     HAVING count > 1
     ORDER BY f.size DESC, f.name ASC
     LIMIT 500`,
    [minSize || 0]
  );
  
  return duplicates;
});

// 중복 파일 찾기 - 특정 디스크
ipcMain.handle('find-duplicates-disk', (event, diskId, minSize) => {
  const duplicates = queryAll(
    `SELECT f.name, f.size, COUNT(*) as count,
            GROUP_CONCAT(DISTINCT f.parent_path) as paths
     FROM files f
     WHERE f.disk_id = ? AND f.is_directory = 0 AND f.size >= ?
     GROUP BY f.name, f.size
     HAVING count > 1
     ORDER BY f.size DESC, f.name ASC
     LIMIT 500`,
    [diskId, minSize || 0]
  );
  
  return duplicates;
});

// 중복 파일 상세 정보 조회
ipcMain.handle('get-duplicate-files', (event, fileName, fileSize, diskId) => {
  if (diskId) {
    return queryAll(
      `SELECT f.*, d.name as disk_name
       FROM files f
       JOIN disks d ON f.disk_id = d.id
       WHERE f.name = ? AND f.size = ? AND f.disk_id = ?
       ORDER BY f.path ASC`,
      [fileName, fileSize, diskId]
    );
  } else {
    return queryAll(
      `SELECT f.*, d.name as disk_name
       FROM files f
       JOIN disks d ON f.disk_id = d.id
       WHERE f.name = ? AND f.size = ?
       ORDER BY d.name ASC, f.path ASC`,
      [fileName, fileSize]
    );
  }
});

// 디스크 정보 조회
ipcMain.handle('get-disk-info', (event, diskId) => {
  return queryOne('SELECT * FROM disks WHERE id = ?', [diskId]);
});

// 폴더 크기 계산
ipcMain.handle('get-folder-size', (event, diskId, folderPath) => {
  const pattern = folderPath ? `${folderPath}\\%` : '%';
  return queryOne(
    `SELECT SUM(size) as total_size, COUNT(*) as file_count
     FROM files 
     WHERE disk_id = ? AND (path LIKE ? OR path = ?)`,
    [diskId, pattern, folderPath]
  );
});

// ==================== 비밀번호 관리 IPC ====================

// 비밀번호 설정 여부 확인
ipcMain.handle('has-password', () => {
  return hasPassword();
});

// 비밀번호 검증
ipcMain.handle('check-password', (event, password) => {
  return checkPassword(password);
});

// 비밀번호 설정
ipcMain.handle('set-password', (event, password) => {
  return setPassword(password);
});

// 비밀번호 변경
ipcMain.handle('change-password', (event, oldPassword, newPassword) => {
  if (!checkPassword(oldPassword)) {
    return { success: false, error: '현재 비밀번호가 틀립니다.' };
  }
  const success = setPassword(newPassword);
  return { success, error: success ? null : '비밀번호 변경에 실패했습니다.' };
});

// 비밀번호 제거
ipcMain.handle('remove-password', (event, password) => {
  if (!checkPassword(password)) {
    return { success: false, error: '비밀번호가 틀립니다.' };
  }
  const success = removePassword();
  return { success, error: success ? null : '비밀번호 제거에 실패했습니다.' };
});

// 앱 준비 완료
app.whenReady().then(async () => {
  await initDatabase();
  createWindow();
});

// 모든 창 닫힐 때
app.on('window-all-closed', () => {
  if (db) {
    saveDatabase();
    db.close();
  }
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 주기적 저장 (5분마다)
setInterval(() => {
  saveDatabase();
}, 5 * 60 * 1000);
