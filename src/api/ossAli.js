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
