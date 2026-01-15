import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateOrganisation } from '../redux/OrganisationSlice';
import { X, Upload, Trash2, Loader } from 'lucide-react';

const EditOrganisationModal = ({ isOpen, onClose, organisation }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.organisations);

  const [formData, setFormData] = useState({
    name: '',
    orgCode: '',
    description: '',
    year: new Date().getFullYear(),
    linkUrl: '',
    contactPerson: '',
    email: '',
    phone: '',
    services: '',
    status: 'Active',
  });

  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [media, setMedia] = useState([]);
  const [mediaPreview, setMediaPreview] = useState([]);
  const [convertingImages, setConvertingImages] = useState(false);

  // Initialize form with organisation data
  useEffect(() => {
    if (organisation) {
      setFormData({
        name: organisation.name || '',
        orgCode: organisation.orgCode || '',
        description: organisation.description || '',
        year: organisation.year || new Date().getFullYear(),
        linkUrl: organisation.linkUrl || '',
        contactPerson: organisation.contactPerson || '',
        email: organisation.email || '',
        phone: organisation.phone || '',
        services: organisation.services
          ? organisation.services.map(s => s.service).join(', ')
          : '',
        status: organisation.status || 'Active',
      });

      // Set existing logo
      if (organisation.logo) {
        setLogo(organisation.logo);
        setLogoPreview(organisation.logo);
      }

      // Set existing media
      if (organisation.media && organisation.media.length > 0) {
        setMedia(organisation.media);
        setMediaPreview(
          organisation.media.map(m => ({
            type: m.mediaType,
            url: m.url,
            _id: m._id,
          }))
        );
      }
    }
  }, [organisation]);

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle logo upload
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setLogo(base64);
      setLogoPreview(base64);
    }
  };

  // Handle media uploads
  const handleMediaUpload = async (e) => {
    const files = Array.from(e.target.files);
    setConvertingImages(true);

    try {
      const newMediaItems = [];
      const newPreviews = [];

      for (const file of files) {
        const base64 = await fileToBase64(file);
        const mediaType = file.type.includes('pdf') ? 'Document' : 'Picture';

        newMediaItems.push({
          mediaType,
          url: base64,
        });

        newPreviews.push({
          type: mediaType,
          url: base64,
        });
      }

      setMedia((prev) => [...prev, ...newMediaItems]);
      setMediaPreview((prev) => [...prev, ...newPreviews]);
    } catch (error) {
      console.error('Error converting files:', error);
      alert('Error uploading files. Please try again.');
    } finally {
      setConvertingImages(false);
    }
  };

  // Remove logo
  const handleRemoveLogo = () => {
    setLogo(null);
    setLogoPreview(null);
  };

  // Remove media item
  const handleRemoveMedia = (index) => {
    setMedia((prev) => prev.filter((_, i) => i !== index));
    setMediaPreview((prev) => prev.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Parse services
    const servicesArray = formData.services
      ? formData.services.split(',').map((s) => ({ service: s.trim() }))
      : [];

    // Create update object
    const updateData = {
      name: formData.name,
      description: formData.description,
      year: parseInt(formData.year),
      linkUrl: formData.linkUrl,
      contactPerson: formData.contactPerson,
      email: formData.email,
      phone: formData.phone,
      services: servicesArray,
      logo: logo,
      media: media,
      status: formData.status,
    };

    try {
      await dispatch(
        updateOrganisation({
          orgCode: formData.orgCode,
          organisationData: updateData,
        })
      ).unwrap();
      onClose();
    } catch (error) {
      console.error('Failed to update organisation:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-4xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            Edit Organisation
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto"
        >
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organisation Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organisation Code
                </label>
                <input
                  type="text"
                  name="orgCode"
                  value={formData.orgCode}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed uppercase"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Organisation code cannot be changed
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website URL
                </label>
                <input
                  type="url"
                  name="linkUrl"
                  value={formData.linkUrl}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Contact Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Person
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Services</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Services (comma separated)
              </label>
              <input
                type="text"
                name="services"
                value={formData.services}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Web Development, Branding, SEO"
              />
              <p className="text-xs text-gray-500 mt-1">
                Separate multiple services with commas
              </p>
            </div>
          </div>

          {/* Logo Upload */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Logo</h3>

            {logoPreview ? (
              <div className="relative inline-block">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="w-48 h-48 object-contain border border-gray-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                <label
                  htmlFor="logo-upload-edit"
                  className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                >
                  Click to upload logo
                </label>
                <p className="text-sm text-gray-500 mt-2">
                  PNG, JPG, GIF up to 10MB
                </p>
                <input
                  id="logo-upload-edit"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Media Gallery Upload */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Media Gallery
            </h3>

            {convertingImages && (
              <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg">
                <Loader className="animate-spin text-blue-600" size={20} />
                <span className="text-sm text-blue-700">
                  Converting images...
                </span>
              </div>
            )}

            {mediaPreview.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                {mediaPreview.map((item, index) => (
                  <div key={index} className="relative group">
                    {item.type === 'Picture' ? (
                      <img
                        src={item.url}
                        alt={`Media ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-gray-300"
                      />
                    ) : (
                      <div className="w-full h-32 flex items-center justify-center bg-gray-100 rounded-lg border border-gray-300">
                        <div className="text-center">
                          <div className="text-3xl mb-1">📄</div>
                          <div className="text-xs text-gray-600">Document</div>
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <Upload size={48} className="mx-auto text-gray-400 mb-4" />
              <label
                htmlFor="media-upload-edit"
                className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
              >
                Click to add more media
              </label>
              <p className="text-sm text-gray-500 mt-2">
                Images and PDFs up to 10MB each
              </p>
              <input
                id="media-upload-edit"
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={handleMediaUpload}
                className="hidden"
                disabled={convertingImages}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || convertingImages}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Updating...
                </>
              ) : (
                'Update Organisation'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditOrganisationModal;