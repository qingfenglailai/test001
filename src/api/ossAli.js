import OSS from 'ali-oss';

// 阿里云 OSS 配置
const config = {
  region: 'oss-us-east-1', // 替换为你的 Bucket 所在地域
  accessKeyId: 'LTAI5tNPWfDAEMf7DxnqWb6u', // 替换为你的 AccessKeyId
  accessKeySecret: 'FQlXZ8TpDTrcrSLCcooPSMTZ1MOZwG', // 替换为你的 AccessKeySecret
  bucket: 'dropshipchinapro' // 替换为你的 Bucket 名称
};

const client = new OSS(config);

export const uploadImageToOss = async (base64Data) => {
  try {
    // 将 Base64 数据转换为 Blob
    const base64ToBlob = (base64) => {
      const parts = base64.split(';base64,');
      const contentType = parts[0].split(':')[1];
      const raw = window.atob(parts[1]);
      const rawLength = raw.length;
      const uInt8Array = new Uint8Array(rawLength);
      for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
      }
      return new Blob([uInt8Array], { type: contentType });
    };

    const blob = base64ToBlob(base64Data);
    const fileName = `uploads/${Date.now()}.${base64Data.split(';')[0].split('/')[1]}`; // 生成唯一文件名
    const result = await client.put(fileName, blob);
    return result.url; // 返回图片的访问地址
  } catch (error) {
    console.error('上传失败:', error);
    throw error;
  }
};


/**
 * 自动识别文件类型并上传到 OSS（JS 版）
 * @param {File|Blob} file        原生 File / Blob
 * @param {string} fileName       最终存储在 OSS 上的文件名（含路径）
 * @returns {Promise<{url:string,etag:string}>}
 */
export async function autoUploadOSS(file, fileName) {
  console.log(file, fileName);
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  const client = new OSS(config);

  const result = await client.put(fileName, file.raw, {
    headers: { 'Content-Type': mime },
  });
  let uploadInfo =   { name: fileName, url: result.url};
  return uploadInfo;
}

/* ---------- 常见后缀 → Mime-Type 映射表 ---------- */
const MIME_MAP = {
  // 图片
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  // 文档
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  // 视频
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  avi: 'video/x-msvideo',
  mkv: 'video/x-matroska',
  // 音频
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  // 压缩包
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed',
  // 代码
  js: 'text/javascript',
  ts: 'text/typescript',
  json: 'application/json',
  xml: 'application/xml',
  html: 'text/html',
  css: 'text/css',
};
