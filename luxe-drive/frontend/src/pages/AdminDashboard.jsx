import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createCar, reset } from '../features/carSlice';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const [formData, setFormData] = useState({
    make: '', model: '', year: '', category: '', pricePerDay: '', imageUrl: '', longitude: '77.2090', latitude: '28.6139'
  });

  const { make, model, year, category, pricePerDay, imageUrl, longitude, latitude } = formData;
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);
  const { isLoading, isError, isSuccess, message } = useSelector((state) => state.cars);

  useEffect(() => {
    // 1. Enterprise Security: Evict users who are NOT Admins immediately
    if (!user || user.role !== 'admin') {
      alert("Unauthorized Access: Only Administrators can enter the Operations Control Panel.");
      navigate('/');
    }

    if (isError) { alert("Upload Failed: " + message); }
    if (isSuccess) {
      alert("Vehicle Successfully Deployed to Global Fleet Database! ✅");
      setFormData({ make: '', model: '', year: '', category: '', pricePerDay: '', imageUrl: '', longitude: '77.2090', latitude: '28.6139' });
    }
    dispatch(reset());
  }, [user, navigate, isSuccess, isError, message, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({ ...prevState, [e.target.name]: e.target.value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    // Reconstruct data to precisely match our robust MongoDB Mongoose Configuration
    const carPack = {
      make, model, year: Number(year), category, pricePerDay: Number(pricePerDay),
      images: [imageUrl],
      location: { type: 'Point', coordinates: [Number(longitude), Number(latitude)] } // Geocoded Map Integration Payload!
    };
    dispatch(createCar(carPack));
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-luxe-dark text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-gray-900 border border-luxe-gold/20 p-8 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <h2 className="text-3xl font-bold uppercase tracking-widest text-center mb-8 border-b border-gray-800 pb-4">
            <span className="text-luxe-gold">Admin</span> Operations Panel
          </h2>

          <h3 className="text-xl font-medium tracking-wide mb-6">Deploy New Vehicle to Global Inventory</h3>
          
          <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Automaker Make</label>
               <input type="text" name="make" value={make} onChange={onChange} className="w-full bg-gray-800 border filter-none border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-luxe-gold" placeholder="e.g. Porsche" required />
            </div>
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Vehicle Model</label>
               <input type="text" name="model" value={model} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-white" placeholder="e.g. 911 GT3 RS" required />
            </div>
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Year</label>
               <input type="number" name="year" value={year} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-white" placeholder="2024" required />
            </div>
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Category Segment</label>
               <select name="category" value={category} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-white" required>
                 <option value="" disabled>Select Segment</option>
                 <option value="Supercar">Supercar</option>
                 <option value="Luxury SUV">Luxury SUV</option>
                 <option value="Luxury Sedan">Luxury Sedan</option>
               </select>
            </div>
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">Daily Rate (INR)</label>
               <input type="number" name="pricePerDay" value={pricePerDay} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-luxe-gold font-bold" placeholder="e.g. 250000" required />
            </div>
            <div>
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-2">High-Res Gallery Image URL</label>
               <input type="text" name="imageUrl" value={imageUrl} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 focus:outline-none focus:border-luxe-gold text-white" placeholder="https://unsplash..." required />
            </div>
            
            <div className="md:col-span-2 pt-4 border-t border-gray-800">
               <label className="block text-gray-400 text-xs tracking-widest uppercase mb-4 text-center">Precise Geo-Spatial Coordinates (Map feature)</label>
               <div className="flex gap-4">
                 <input type="text" name="longitude" value={longitude} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-center focus:border-luxe-gold" placeholder="Longitude" required />
                 <input type="text" name="latitude" value={latitude} onChange={onChange} className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-center focus:border-luxe-gold" placeholder="Latitude" required />
               </div>
            </div>

            <div className="md:col-span-2 mt-6">
               <button type="submit" disabled={isLoading} className="w-full bg-luxe-gold text-black font-bold py-4 rounded uppercase tracking-wider hover:bg-yellow-500 shadow-[0_0_20px_rgba(212,175,55,0.4)] disabled:opacity-50 transition-all">
                 {isLoading ? 'Encrypting & Injecting into MongoDB...' : 'Upload Vehicle to Global Fleet'}
               </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
