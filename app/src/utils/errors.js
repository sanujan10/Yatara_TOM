// Error handling utilities

export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  const message = getErrorMessage(error);
  return {
    message,
    status: error.response?.status || 500,
    data: error.response?.data,
  };
};

export const isNetworkError = (error) => {
  return !error.response && error.message === 'Network Error';
};

export const isTimeoutError = (error) => {
  return error.code === 'ECONNABORTED';
};
