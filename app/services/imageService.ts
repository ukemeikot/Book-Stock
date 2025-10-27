import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

/**
 * Requests necessary permissions for the camera and media library.
 * @returns true if permissions are granted, false otherwise.
 */
const requestPermissions = async (): Promise<boolean> => {
  // Request Camera permissions
  const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
  
  // Request Media Library permissions (for picking images from gallery)
  const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
    Alert.alert(
      "Permission Required", 
      "We need camera and photo library permissions to add product images."
    );
    return false;
  }
  return true;
};

/**
 * Allows the user to select an image either by 
 * taking a photo or picking from the gallery.
 * @param useCamera If true, launches the camera; 
 * otherwise, launches the gallery.
 * @returns The local URI string of the selected 
 * image, or null if cancelled/failed.
 */
export const pickImage = async (useCamera: boolean): Promise<string | null> => {
  if (!(await requestPermissions())) {
    return null;
  }

  let result: ImagePicker.ImagePickerResult;

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true, 
    quality: 0.5,
  };

  if (useCamera) {
    result = await ImagePicker.launchCameraAsync(options);
  } else {
    result = await ImagePicker.launchImageLibraryAsync(options);
  }

  // Check if the user cancelled the operation
  if (result.canceled) {
    return null;
  }

  // Return the persistent local URI
  return result.assets && result.assets.length > 0 ? result.assets[0].uri : null;
};