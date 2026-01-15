import { configureStore } from '@reduxjs/toolkit'
import organisationReducer from './redux/OrganisationSlice'

export const store = configureStore({
  reducer: {
    organisations: organisationReducer
  },
})