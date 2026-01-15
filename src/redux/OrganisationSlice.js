// redux/organisationSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_BASE_URL = process.env.REACT_APP_API_URL;

// Async thunks for API calls
export const fetchOrganisations = createAsyncThunk(
  'organisations/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/organisations`);
      const data = await response.json();
      
      if (!data.success) {
        return rejectWithValue(data.message);
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchOrganisationByCode = createAsyncThunk(
  'organisations/fetchByCode',
  async (orgCode, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/organisations/${orgCode}`);
      const data = await response.json();
      
      if (!data.success) {
        return rejectWithValue(data.message);
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createOrganisation = createAsyncThunk(
  'organisations/create',
  async (organisationData, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/organisations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(organisationData),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        return rejectWithValue(data.message);
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateOrganisation = createAsyncThunk(
  'organisations/update',
  async ({ orgCode, organisationData }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/organisations/${orgCode}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(organisationData),
      });
      
      const data = await response.json();
      
      if (!data.success) {
        return rejectWithValue(data.message);
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteOrganisation = createAsyncThunk(
  'organisations/delete',
  async (orgCode, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/organisations/${orgCode}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (!data.success) {
        return rejectWithValue(data.message);
      }
      
      return orgCode;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const organisationSlice = createSlice({
  name: 'organisations',
  initialState: {
    organisations: [],
    selectedOrganisation: null,
    loading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearSelectedOrganisation: (state) => {
      state.selectedOrganisation = null;
    },
    clearMessages: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all organisations
      .addCase(fetchOrganisations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrganisations.fulfilled, (state, action) => {
        state.loading = false;
        state.organisations = action.payload;
      })
      .addCase(fetchOrganisations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch single organisation
      .addCase(fetchOrganisationByCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrganisationByCode.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrganisation = action.payload;
      })
      .addCase(fetchOrganisationByCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create organisation
      .addCase(createOrganisation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(createOrganisation.fulfilled, (state, action) => {
        state.loading = false;
        state.organisations.unshift(action.payload);
        state.success = 'Organisation created successfully!';
      })
      .addCase(createOrganisation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update organisation
      .addCase(updateOrganisation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(updateOrganisation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.organisations.findIndex(
          org => org.orgCode === action.payload.orgCode
        );
        if (index !== -1) {
          state.organisations[index] = action.payload;
        }
        state.selectedOrganisation = action.payload;
        state.success = 'Organisation updated successfully!';
      })
      .addCase(updateOrganisation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Delete organisation
      .addCase(deleteOrganisation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(deleteOrganisation.fulfilled, (state, action) => {
        state.loading = false;
        state.organisations = state.organisations.filter(
          org => org.orgCode !== action.payload
        );
        state.success = 'Organisation deleted successfully!';
      })
      .addCase(deleteOrganisation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedOrganisation, clearMessages } = organisationSlice.actions;
export default organisationSlice.reducer;