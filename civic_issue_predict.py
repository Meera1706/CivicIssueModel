import tensorflow as tf
from tensorflow.keras.utils import load_img, img_to_array
import matplotlib.pyplot as plt
import numpy as np

# Load model
model = tf.keras.models.load_model("civic_issue_model_updated.h5")

# Prediction function
def predict_image(img_path):
    IMG_SIZE = (224, 224)
    img = load_img(img_path, target_size=IMG_SIZE)
    img_array = img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0) / 255.0

    prediction = model.predict(img_array)
    class_index = np.argmax(prediction, axis=1)[0]
    class_labels = ['pothole','garbage','trafficlight']
    return class_labels[class_index], img  # return both label and image

# Test image
test_img_path = "dataset/val/trafficlight/green_5.jpg"
pred_label, img = predict_image(test_img_path)

# Display image with label
plt.imshow(img)
plt.axis('off')
plt.title("Predicted: " + pred_label)
plt.show()
