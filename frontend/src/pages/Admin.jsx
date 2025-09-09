import React, { useEffect, useMemo, useState } from 'react';
import { productsApi, uploadApi } from '../api/products';
import { accountApi } from '../api/account';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const Admin = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('products'); // products | users
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [usersError, setUsersError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', price: '', category: '', image: '', description: '', inStock: true });
  const [file, setFile] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editFile, setEditFile] = useState(null);
  const token = JSON.parse(localStorage.getItem('auth') || '{}').token;

  const load = async () => {
    setLoading(true);
    try {
      const data = await productsApi.list();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const loadUsers = async () => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const list = await accountApi.adminListUsers(token);
      setUsers(list);
    } catch (err) {
      console.error('Failed to load users:', err);
      setUsers([]);
      setUsersError(err.message || 'Failed to load users');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'users') {
      loadUsers();
    }
  }, [tab]);

  const openUser = async (u) => {
    setSelectedUser(u);
    const detail = await accountApi.adminGetUser(u.id, token);
    setUserDetail(detail);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageFilename = form.image;
      if (file) {
        const uploaded = await uploadApi.uploadImage(file, token);
        imageFilename = uploaded.filename;
      }
      await productsApi.create({ ...form, image: imageFilename, price: Number(form.price) }, token);
      setForm({ name: '', price: '', category: '', image: '', description: '', inStock: true });
      setFile(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  const update = async (id, patch) => {
    setSaving(true);
    try {
      await productsApi.update(id, patch, token);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    // simple confirmation
    const ok = window.confirm('Are you sure you want to delete this product?');
    if (!ok) return;
    setSaving(true);
    try {
      await productsApi.delete(id, token);
      load();
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  }, [items, query]);

  const openEdit = (product) => {
    setEditItem(product);
    setEditFile(null);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditItem(null);
    setEditFile(null);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    try {
      let imageFilename = editItem.image;
      if (editFile) {
        const uploaded = await uploadApi.uploadImage(editFile, token);
        imageFilename = uploaded.filename;
      }
      await productsApi.update(editItem.id, {
        name: editItem.name,
        price: Number(editItem.price),
        category: editItem.category,
        description: editItem.description,
        image: imageFilename,
        inStock: !!editItem.inStock
      }, token);
      closeEdit();
      load();
    } finally {
      setSaving(false);
    }
  };

  console.log('Admin page - user:', user);
  if (!user) {
    console.log('No user found, redirecting to login');
    return <Navigate to="/login" />;
  }
  if (user.role !== 'admin') {
    console.log('User role is not admin:', user.role);
    return <div className="p-6">Forbidden: Admins only.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <div className="ml-4 inline-flex rounded-lg border bg-white">
              <button className={`px-3 py-1.5 rounded-l-lg ${tab==='products'?'bg-blue-600 text-white':'text-gray-700'}`} onClick={()=>setTab('products')}>Products</button>
              <button className={`px-3 py-1.5 rounded-r-lg ${tab==='users'?'bg-blue-600 text-white':'text-gray-700'}`} onClick={()=>setTab('users')}>Users</button>
            </div>
          </div>
          <div className="relative w-full max-w-xs">
            <input
              className="w-full border border-gray-300 bg-white rounded-lg pl-3 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search name, category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="absolute right-3 top-2.5 text-gray-400">⌘K</span>
          </div>
        </div>

        {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={save} className="lg:col-span-1 bg-white p-5 rounded-xl shadow border border-gray-100">
            <h2 className="text-lg font-semibold mb-4">Create new product</h2>
            <div className="space-y-3">
              <input className="w-full border p-2 rounded" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
              <input className="w-full border p-2 rounded" placeholder="Price" type="number" step="0.01" value={form.price} onChange={e=>setForm({...form, price:e.target.value})} required />
              <input className="w-full border p-2 rounded" placeholder="Category" value={form.category} onChange={e=>setForm({...form, category:e.target.value})} />
              <textarea className="w-full border p-2 rounded" rows="3" placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
              <div className="space-y-2">
                <input className="w-full border p-2 rounded" placeholder="Image URL (optional)" value={form.image} onChange={e=>setForm({...form, image:e.target.value})} />
                <input className="w-full border p-2 rounded" type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0] || null)} />
                {(file || form.image) && (
                  <div className="pt-1">
                    <img 
                      className="h-28 w-28 object-contain rounded border bg-gray-50 p-2" 
                      src={file ? URL.createObjectURL(file) : form.image} 
                      alt="preview" 
                    />
                  </div>
                )}
              </div>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.inStock} onChange={e=>setForm({...form, inStock:e.target.checked})} /> In Stock</label>
              <button disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg transition-colors">{saving ? 'Saving...' : 'Create Product'}</button>
            </div>
          </form>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow border border-gray-100">
              <div className="px-5 py-3 border-b text-sm text-gray-600">{loading ? 'Loading products...' : `${filtered.length} products`}</div>
              <div className="divide-y">
                {filtered.map(p => (
                  <div key={p.id} className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <img src={p.image} alt={p.name} className="w-16 h-16 object-contain rounded bg-gray-50 p-1" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{p.name}</div>
                        <div className="text-sm text-gray-600">PKR {p.price} • {p.category || 'Uncategorized'} {p.inStock ? <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">In Stock</span> : <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-xs">Out</span>}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button className="px-3 py-1.5 rounded-lg border hover:bg-gray-50" onClick={() => update(p.id, { inStock: !p.inStock })}>{p.inStock ? 'Mark Out' : 'Mark In'}</button>
                      <button className="px-3 py-1.5 rounded-lg border hover:bg-gray-50" onClick={() => openEdit(p)}>Edit</button>
                      <button className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white" onClick={() => remove(p.id)}>Delete</button>
                    </div>
                  </div>
                ))}
                {!loading && filtered.length === 0 && (
                  <div className="p-8 text-center text-gray-500">No products match your search.</div>
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        {tab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white rounded-xl shadow border border-gray-100">
              <div className="px-5 py-3 border-b text-sm text-gray-600">{usersLoading ? 'Loading users...' : `${users.length} users`}</div>
              <div className="divide-y max-h-[70vh] overflow-auto">
                {usersError && (
                  <div className="p-4 text-red-600 text-sm">
                    {usersError}
                    {!token && <div className="text-gray-600 mt-1">Please login with an admin account (backend auth) to view users.</div>}
                  </div>
                )}
                {users.map(u => (
                  <div key={u.id} className={`p-4 cursor-pointer hover:bg-gray-50 ${selectedUser?.id===u.id?'bg-blue-50':''}`} onClick={()=>openUser(u)}>
                    <div className="font-medium">{u.firstName} {u.lastName}</div>
                    <div className="text-sm text-gray-600">{u.email}</div>
                    <div className="text-xs text-gray-500">{u.role} • Joined {new Date(u.createdAt).toLocaleDateString()}</div>
                  </div>
                ))}
                {!usersLoading && users.length===0 && (
                  <div className="p-8 text-center text-gray-500">No users</div>
                )}
              </div>
            </div>
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow border border-gray-100 p-5 min-h-[50vh]">
                {!userDetail && <div className="text-gray-500">Select a user to view details</div>}
                {userDetail && (
                  <div className="space-y-6">
                    <div>
                      <div className="text-lg font-semibold">{userDetail.user.firstName} {userDetail.user.lastName}</div>
                      <div className="text-sm text-gray-600">{userDetail.user.email} • {userDetail.user.role}</div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Orders</h3>
                      <div className="divide-y border rounded">
                        {userDetail.orders.map(o => (
                          <div key={o.id} className="p-3 flex items-center justify-between">
                            <div>
                              <div className="font-medium">Order #{o.id}</div>
                              <div className="text-sm text-gray-600">{new Date(o.createdAt).toLocaleString()} • {o.paymentMethod?.toUpperCase()} • {o.status}</div>
                            </div>
                            <div className="font-semibold">PKR {Number(o.total).toFixed(2)}</div>
                          </div>
                        ))}
                        {userDetail.orders.length===0 && <div className="p-4 text-center text-gray-500">No orders</div>}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Addresses</h3>
                      <div className="space-y-2">
                        {userDetail.addresses.map(a => (
                          <div key={a.id} className="p-3 border rounded">
                            <div className="font-medium">{a.line1} {a.line2 || ''}</div>
                            <div className="text-sm text-gray-600">{a.city}, {a.state} {a.postalCode}, {a.country}</div>
                          </div>
                        ))}
                        {userDetail.addresses.length===0 && <div className="p-4 text-center text-gray-500">No addresses</div>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {editOpen && editItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={closeEdit} />
            <div className="relative bg-white w-full max-w-lg rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Edit product</h3>
                <button onClick={closeEdit} className="text-gray-500 hover:text-gray-800">✕</button>
              </div>
              <form onSubmit={submitEdit} className="space-y-3">
                <input className="w-full border p-2 rounded" placeholder="Name" value={editItem.name} onChange={e=>setEditItem({...editItem, name:e.target.value})} required />
                <input className="w-full border p-2 rounded" placeholder="Price" type="number" step="0.01" value={editItem.price} onChange={e=>setEditItem({...editItem, price:e.target.value})} required />
                <input className="w-full border p-2 rounded" placeholder="Category" value={editItem.category || ''} onChange={e=>setEditItem({...editItem, category:e.target.value})} />
                <textarea className="w-full border p-2 rounded" rows="3" placeholder="Description" value={editItem.description || ''} onChange={e=>setEditItem({...editItem, description:e.target.value})} />
                <div className="space-y-2">
                  <input className="w-full border p-2 rounded" placeholder="Image URL (optional)" value={editItem.image || ''} onChange={e=>setEditItem({...editItem, image:e.target.value})} />
                  <input className="w-full border p-2 rounded" type="file" accept="image/*" onChange={e=>setEditFile(e.target.files?.[0] || null)} />
                  {(editFile || editItem.image) && (
                    <div className="pt-1">
                      <img 
                        className="h-28 w-28 object-contain rounded border bg-gray-50 p-2" 
                        src={editFile ? URL.createObjectURL(editFile) : editItem.image} 
                        alt="preview" 
                      />
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-2"><input type="checkbox" checked={!!editItem.inStock} onChange={e=>setEditItem({...editItem, inStock:e.target.checked})} /> In Stock</label>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button type="button" onClick={closeEdit} className="px-4 py-2 rounded-lg border hover:bg-gray-50">Cancel</button>
                  <button disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;


