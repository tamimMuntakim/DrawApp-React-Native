import React, { useRef, useState } from 'react';
import { StyleSheet, View, Button, PanResponder, GestureResponderEvent, PanResponderGestureState, Modal, Text, TouchableOpacity, Appearance } from 'react-native';
import Canvas from 'react-native-canvas';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Image } from 'react-native';

export default function HomeScreen() {
  const canvasRef = useRef<any>(null);
  const contextRef = useRef<any>(null);
  const viewShotRef = useRef<any>(null);
  const [lineColor, setLineColor] = useState('black');
  const [isModalVisible, setIsModalVisible] = useState(false);


  const handleCanvas = (canvas: any) => {
    if (canvas) {
      const context = canvas.getContext('2d');
      canvas.width = 300;
      canvas.height = 300;
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.lineWidth = 2;
      context.strokeStyle = lineColor;
      context.lineCap = 'round';
      canvasRef.current = canvas;
      contextRef.current = context;
    }
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (event: GestureResponderEvent, gestureState: PanResponderGestureState) => {
      const { locationX, locationY } = event.nativeEvent;
      if (contextRef.current) {
        contextRef.current.lineTo(locationX, locationY);
        contextRef.current.stroke();
      }
    },
    onPanResponderGrant: (event: GestureResponderEvent) => {
      const { locationX, locationY } = event.nativeEvent;
      if (contextRef.current) {
        contextRef.current.beginPath();
        contextRef.current.moveTo(locationX, locationY);
      }
    },
    onPanResponderRelease: () => {
      if (contextRef.current) {
        contextRef.current.closePath();
      }
    },
  });

  const changeBackgroundColor = () => {
    if (contextRef.current) {
      contextRef.current.fillStyle = 'lightblue';
      contextRef.current.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const changeBackgroundImage = async () => {
    if (contextRef.current && canvasRef.current) {
      const imgUri = Image.resolveAssetSource(require('../../assets/images/pexels-pixabay-164025.jpg')).uri;
      console.log('Image URI:', imgUri);

      const image = new canvasRef.current.constructor.Image(canvasRef.current);
      image.src = imgUri;

      image.addEventListener('load', () => {
        console.log('Image loaded successfully');
        contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        contextRef.current.drawImage(image, 0, 0, canvasRef.current.width, canvasRef.current.height);
      });

      image.addEventListener('error', (error: any) => {
        console.error('Failed to load image:', error);
      });
    }
  };

  const changeLineColor = (color: string) => {
    setLineColor(color); // Update state
    if (contextRef.current) {
      contextRef.current.strokeStyle = color;
    }
    setIsModalVisible(false);
  };

  const saveCanvas = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      if (canvasRef.current) {
        const dataURL = await canvasRef.current.toDataURL();
        const base64Data = dataURL.split(',')[1];

        const fileUri = FileSystem.documentDirectory + 'drawing.png';
        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const asset = await MediaLibrary.createAssetAsync(fileUri);
        await MediaLibrary.createAlbumAsync('MyDrawings', asset, false);
        alert(`Image saved to gallery under "MyDrawings" album. Path: ${asset.uri}`);
      }
    } catch (error) {
      console.error('Error saving canvas:', error);
      alert('Failed to save the canvas. Please try again.');
    }
  };

  const requestPermissions = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access media library is required!');
      return false;
    }
    return true;
  };

  const clearCanvas = () => {
    if (canvasRef.current && contextRef.current) {
      contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      contextRef.current.fillStyle = 'white';
      contextRef.current.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  return (
    <View style={styles.container}>
      <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1.0 }}>
        <View {...panResponder.panHandlers}>
          <Canvas ref={handleCanvas} style={styles.canvas} />
        </View>
      </ViewShot>
      <View style={styles.buttonContainer}>
        <Button title="Change BG Color" onPress={changeBackgroundColor} />
        <Button title="Change BG Image" onPress={changeBackgroundImage} />
        <Button title="Change Line Color" onPress={() => setIsModalVisible(true)} />
        <Button title="Save Canvas" onPress={saveCanvas} />
        <Button title="Clear Canvas" onPress={clearCanvas} />
      </View>
      <Modal visible={isModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Line Color</Text>
            <TouchableOpacity style={[styles.colorOption, { backgroundColor: 'black' }]} onPress={() => changeLineColor('black')}>
              <Text style={styles.colorText}>Black</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.colorOption, { backgroundColor: 'red' }]} onPress={() => changeLineColor('red')}>
              <Text style={styles.colorText}>Red</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.colorOption, { backgroundColor: 'blue' }]} onPress={() => changeLineColor('blue')}>
              <Text style={styles.colorText}>Blue</Text>
            </TouchableOpacity>
            <Button title="Cancel" onPress={() => setIsModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingTop: 100,
  },
  canvas: {
    width: 300,
    height: 300,
    borderWidth: 1,
    borderColor: 'black',
    marginBottom: 20,
  },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
    width: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 300,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  colorOption: {
    width: '100%',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  colorText: {
    color: 'white',
    fontWeight: 'bold',
  },
});