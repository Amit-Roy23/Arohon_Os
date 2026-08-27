import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function testEditWorkItem() {
  try {
    // 1. Login as Super Admin
    const loginRes = await fetch('http://localhost:4000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'boss@arohon.com', password: 'Arohon2026!' }),
    });
    const loginData = await loginRes.json() as any;
    const token = loginData.data?.accessToken;
    console.log('Login token active:', !!token);

    // 2. Fetch departments
    const deptRes = await fetch('http://localhost:4000/api/v1/departments', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const depts = (await deptRes.json() as any).data;
    const dept1 = depts[0]?.id;
    const dept2 = depts[1]?.id;

    // 3. Create a work item
    const createRes = await fetch('http://localhost:4000/api/v1/work-items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: 'TASK',
        title: 'Initial Test Task for Edit Testing',
        description: 'Original description here',
        departmentId: dept1,
        priority: 'MEDIUM',
        status: 'TODO',
        attachments: [
          {
            fileName: 'file_initial.pdf',
            fileSize: 1024,
            mimeType: 'application/pdf',
            fileUrl: 'http://localhost:4000/api/v1/storage/file/initial-pdf',
            storageKey: 'initial-pdf',
          },
        ],
      }),
    });
    const createData = (await createRes.json() as any).data;
    console.log('Created work item ID:', createData.id, 'Title:', createData.title, 'Attachments:', createData.attachments?.length);

    // 4. Test Edit: Change Title, Description, Priority, Status, Department, and replace/sync attachments!
    const editRes = await fetch(`http://localhost:4000/api/v1/work-items/${createData.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: 'CALL_TASK',
        title: 'Edited Title: Client Followup Call',
        description: 'Updated instructions for telecaller',
        departmentId: dept2,
        priority: 'URGENT',
        status: 'NOT_CALLED',
        phone: '+91 9999988888',
        contactName: 'Sanjay Gupta',
        callPurpose: 'Discuss web app revamp',
        attachments: [
          // Keep the existing attachment
          createData.attachments[0],
          // Add a new attachment
          {
            fileName: 'call_script.docx',
            fileSize: 2048,
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            fileUrl: 'http://localhost:4000/api/v1/storage/file/call-script-key',
            storageKey: 'call-script-key',
          },
        ],
      }),
    });
    const editData = (await editRes.json() as any).data;
    console.log('Edit Response Status:', editRes.status);
    console.log('Updated work item:');
    console.log(' - Title:', editData.title);
    console.log(' - Type:', editData.type);
    console.log(' - Priority:', editData.priority);
    console.log(' - Status:', editData.status);
    console.log(' - Department:', editData.department?.name);
    console.log(' - Phone:', editData.phone);
    console.log(' - Attachments count:', editData.attachments?.length);
    console.log(' - Attachment names:', editData.attachments?.map((a: any) => a.fileName));

    // 5. Cleanup
    await fetch(`http://localhost:4000/api/v1/work-items/${createData.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('Cleaned up test work item.');
  } catch (err) {
    console.error('Test error:', err);
  }
}

testEditWorkItem();
