# civic_issue_classifier.py
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model
import os

# ----------------------
# Step 1: Set dataset paths
# ----------------------
train_dir = "dataset/train"  # Change if your dataset is elsewhere
val_dir = "dataset/val"

# ----------------------
# Step 2: Image generators
# ----------------------
IMG_SIZE = (224, 224)
BATCH_SIZE = 8  # CPU-friendly

train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.1,
    height_shift_range=0.1,
    horizontal_flip=True
)

val_datagen = ImageDataGenerator(rescale=1./255)

train_generator = train_datagen.flow_from_directory(
    train_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical'
)

val_generator = val_datagen.flow_from_directory(
    val_dir,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='categorical'
)

# ----------------------
# Step 3: Load pre-trained MobileNetV2
# ----------------------
base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224,224,3))
base_model.trainable = False  # Freeze base layers for CPU-friendly training

# Add new classification head
x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(128, activation='relu')(x)
predictions = Dense(train_generator.num_classes, activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=predictions)

# ----------------------
# Step 4: Compile model
# ----------------------
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# ----------------------
# Step 5: Train model
# ----------------------
EPOCHS = 10  # Can increase later
history = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=EPOCHS,
    verbose=1
)

# ----------------------
# Step 6: Save the model
# ----------------------
model.save("civic_issue_model.h5")
print("Model saved as civic_issue_model.h5")

# ----------------------
# Step 7: Predict new image
# ----------------------
def predict_image(img_path):
    from tensorflow.keras.preprocessing import image
    import numpy as np

    img = image.load_img(img_path, target_size=IMG_SIZE)
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0) / 255.0

    prediction = model.predict(img_array)
    class_index = np.argmax(prediction, axis=1)[0]
    class_label = list(train_generator.class_indices.keys())[class_index]

    return class_label

# Example usage:
# print(predict_image("dataset/val/pothole/your_image.jpg"))
