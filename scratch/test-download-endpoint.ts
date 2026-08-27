async function testDownload() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'boss@arohon.com', password: 'Arohon2026!' }),
    });
    const loginData = await loginRes.json() as any;
    const token = loginData.data?.accessToken;
    console.log('Login status:', loginRes.status, 'Token exists:', !!token);

    // 2. Upload a test file
    const form = new FormData();
    const blob = new Blob(['Hello ArohonOS Test File Content - 12345'], { type: 'text/plain' });
    form.append('file', blob, 'test_sample.txt');

    const uploadRes = await fetch('http://localhost:4000/api/v1/storage/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });
    const uploadData = await uploadRes.json() as any;
    console.log('Upload response:', uploadData);

    const storageKey = uploadData.data?.storageKey || uploadData.storageKey;
    const fileUrl = uploadData.data?.fileUrl || uploadData.fileUrl;
    console.log('Storage key:', storageKey, 'File URL:', fileUrl);

    // 3. Test GET file (stream)
    const streamRes = await fetch(`http://localhost:4000/api/v1/storage/file/${storageKey}`);
    console.log('Stream response status:', streamRes.status, 'Content-Type:', streamRes.headers.get('content-type'));

    // 4. Test GET download
    const downloadRes = await fetch(`http://localhost:4000/api/v1/storage/download/${storageKey}?fileName=test_sample.txt`);
    console.log('Download response status:', downloadRes.status, 'Content-Disposition:', downloadRes.headers.get('content-disposition'));
    const content = await downloadRes.text();
    console.log('Downloaded content:', content);
  } catch (err) {
    console.error('Test error:', err);
  }
}

testDownload();
