async function request(url: string, options: any = {}): Promise<any> {
  const fullUrl = `http://localhost:4000/api/v1${url}`;
  const headers: any = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(fullUrl, {
    ...options,
    headers,
    body: options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : undefined,
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

async function run() {
  console.log('--- TESTING FILE ATTACHMENTS & VISIBILITY ---');

  // 1. Login as Super Admin
  const adminLoginRes = await request('/auth/login', {
    method: 'POST',
    body: { email: 'boss@arohon.com', password: 'Arohon2026!' },
  });
  const adminToken = adminLoginRes.data.accessToken;
  console.log('✅ Admin login successful');

  // 2. Get departments and users
  const deptsRes = await request('/departments', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const webDept = deptsRes.data[0];

  const usersRes = await request('/users', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  let employee = usersRes.data.find((u: any) => u.role === 'EMPLOYEE');

  if (!employee) {
    console.log('Creating test employee...');
    const empSignup = await request('/auth/signup', {
      method: 'POST',
      body: {
        email: 'test.worker@arohon.com',
        password: 'SecureEmpPass2026!',
        firstName: 'Test',
        lastName: 'Worker',
        phone: '9876543210',
      },
    });
    const empToken = empSignup.data.accessToken;
    await request('/auth/select-role', {
      method: 'POST',
      headers: { Authorization: `Bearer ${empToken}` },
      body: { jobRole: 'FULL_STACK_DEV' },
    });
    // Approve employee
    const rosterRes = await request('/roster', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const pendingEmp = rosterRes.data.find((e: any) => e.email === 'test.worker@arohon.com');
    if (pendingEmp) {
      await request(`/roster/${pendingEmp.id}/approval`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { action: 'APPROVE', departmentId: webDept.id },
      });
    }
    employee = pendingEmp;
  }

  // 3. Create a work item with attached files
  const testAttachment = {
    fileName: 'design_brief.pdf',
    fileSize: 102400,
    mimeType: 'application/pdf',
    fileUrl: 'http://localhost:4000/uploads/test-design-brief.pdf',
    storageKey: 'test-key-1',
    attachmentType: 'DOCUMENT',
  };

  const soundAttachment = {
    fileName: 'client_call_recording.mp3',
    fileSize: 512000,
    mimeType: 'audio/mpeg',
    fileUrl: 'http://localhost:4000/uploads/test-call.mp3',
    storageKey: 'test-key-2',
    attachmentType: 'AUDIO',
  };

  const createItemRes = await request('/work-items', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      type: 'TASK',
      title: 'Implement Universal File Attachments Preview',
      description: 'Review the attached design brief and audio clip.',
      departmentId: webDept.id,
      assigneeId: employee.id,
      priority: 'HIGH',
      status: 'TODO',
      attachments: [testAttachment, soundAttachment],
    },
  });

  const createdWorkItem = createItemRes.data;
  console.log('✅ Work Item created by Admin:', createdWorkItem.title);
  console.log('   Attachments in created item:', createdWorkItem.attachments?.length);

  // 4. Login as Employee and fetch assigned tasks
  const empLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: employee.email, password: 'SecureEmpPass2026!' },
  });
  const empToken = empLogin.data.accessToken;

  const empTasksRes = await request('/work-items', {
    headers: { Authorization: `Bearer ${empToken}` },
  });
  const myTasks = empTasksRes.data;
  const assignedItem = myTasks.find((t: any) => t.id === createdWorkItem.id);

  console.log('✅ Employee fetched assigned work items count:', myTasks.length);
  if (assignedItem && assignedItem.attachments && assignedItem.attachments.length >= 2) {
    console.log('🎯 VERIFIED: Employee can see all files attached by admin/manager:');
    assignedItem.attachments.forEach((att: any, i: number) => {
      console.log(`   [${i + 1}] ${att.fileName} (${att.mimeType}, ${att.fileSize} bytes) -> URL: ${att.fileUrl}`);
    });
  } else {
    console.error('❌ Attachments missing in employee task query!', assignedItem);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Error running test:', err.message);
  process.exit(1);
});
