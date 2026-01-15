// pages/OrganisationDetails.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
    fetchOrganisationByCode,
    deleteOrganisation,
    clearSelectedOrganisation,
} from '../redux/OrganisationSlice';
import {
    ArrowLeft,
    Edit,
    Trash2,
    ExternalLink,
    Mail,
    Phone,
    User,
    Calendar,
    X,
} from 'lucide-react';
import EditOrganisationModal from '../components/EditOrganisationModal';

const OrganisationDetails = () => {
    const { orgCode } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { selectedOrganisation: org, loading, error } = useSelector(
        (state) => state.organisations
    );

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
      const [showEditModal, setShowEditModal] = useState(false); 
    const [selectedMedia, setSelectedMedia] = useState(null);

    useEffect(() => {
        dispatch(fetchOrganisationByCode(orgCode));

        return () => {
            dispatch(clearSelectedOrganisation());
        };
    }, [dispatch, orgCode]);

    const handleDelete = async () => {
        try {
            await dispatch(deleteOrganisation(orgCode)).unwrap();
            navigate('/');
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const handleBack = () => {
        navigate('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={handleBack}
                        className="text-blue-600 hover:text-blue-800"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!org) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleBack}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft size={24} />
                            </button>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">{org.name}</h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Code: <span className="font-mono">{org.orgCode}</span>
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button 
                             onClick={() => setShowEditModal(true)} 
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                <Edit size={18} />
                                Edit
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                <Trash2 size={18} />
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Logo and Status */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow p-6 sticky top-8">
                            {/* Logo */}
                            <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                                {org.logo ? (
                                    <img
                                        src={org.logo}
                                        alt={org.name}
                                        className="w-full h-full object-contain p-4"
                                    />
                                ) : (
                                    <div className="text-gray-400 text-6xl font-bold">
                                        {org.name.charAt(0)}
                                    </div>
                                )}
                            </div>

                            {/* Status Badge */}
                            <div className="flex justify-center mb-6">
                                <span
                                    className={`px-4 py-2 text-sm font-medium rounded-full ${org.status === 'Active'
                                            ? 'bg-green-100 text-green-800'
                                            : org.status === 'Draft'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}
                                >
                                    {org.status}
                                </span>
                            </div>

                            {/* Quick Info */}
                            <div className="space-y-3 border-t pt-4">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar size={18} />
                                    <span className="text-sm">Year: {org.year}</span>
                                </div>
                                {org.linkUrl && (
                                    <a
                                        href={org.linkUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
                                    >
                                        <ExternalLink size={18} />
                                        Visit Website
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                Description
                            </h2>
                            <p className="text-gray-600 leading-relaxed">
                                {org.description || 'No description available'}
                            </p>
                        </div>

                        {/* Services */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                Services
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {org.services?.map((service, index) => (
                                    <span
                                        key={index}
                                        className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                                    >
                                        {service.service}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Contact Information */}
                        {(org.contactPerson || org.email || org.phone) && (
                            <div className="bg-white rounded-lg shadow p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                    Contact Information
                                </h2>
                                <div className="space-y-3">
                                    {org.contactPerson && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <User size={18} />
                                            <span>{org.contactPerson}</span>
                                        </div>
                                    )}
                                    {org.email && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <Mail size={18} />
                                            <a
                                                href={`mailto:${org.email}`}
                                                className="hover:text-blue-600"
                                            >
                                                {org.email}
                                            </a>
                                        </div>
                                    )}
                                    {org.phone && (
                                        <div className="flex items-center gap-3 text-gray-600">
                                            <Phone size={18} />
                                            <a
                                                href={`tel:${org.phone}`}
                                                className="hover:text-blue-600"
                                            >
                                                {org.phone}
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Media Gallery */}
                        {org.media && org.media.length > 0 && (
                            <div className="bg-white rounded-lg shadow p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                    Media Gallery
                                </h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {org.media.map((media, index) => (
                                        <div
                                            key={index}
                                            onClick={() => setSelectedMedia(media)}
                                            className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-75 transition-opacity"
                                        >
                                            {media.mediaType === 'Picture' ? (
                                                <img
                                                    src={media.url}
                                                    alt={`Media ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <div className="text-center">
                                                        <div className="text-4xl mb-2">📄</div>
                                                        <div className="text-xs text-gray-600">Document</div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {showEditModal && (
        <EditOrganisationModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          organisation={org}
        />
      )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            Delete Organisation
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete <strong>{org.name}</strong>? This
                            action cannot be undone.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Media Modal */}
            {selectedMedia && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
                    onClick={() => setSelectedMedia(null)}
                >
                    <button
                        onClick={() => setSelectedMedia(null)}
                        className="absolute top-4 right-4 text-white hover:text-gray-300"
                    >
                        <X size={32} />
                    </button>
                    <div className="max-w-4xl max-h-full">
                        {selectedMedia.mediaType === 'Picture' ? (
                            <img
                                src={selectedMedia.url}
                                alt="Media"
                                className="max-w-full max-h-[90vh] object-contain"
                            />
                        ) : (
                            <iframe
                                src={selectedMedia.url}
                                className="w-full h-[90vh]"
                                title="Document"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrganisationDetails;