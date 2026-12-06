import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh, VertexData } from "@babylonjs/core";

const BASE_URL = import.meta.env.BASE_URL || '/';

class Renderer {
    constructor(canvas, engine, material_callback, ground_mesh_callback) {
        this.canvas = canvas;
        this.engine = engine;
        this.scenes = [ //Add more entries to create scenes, selectable by dropdown (Make a new CreateScene#{} )
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [500, 500],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.6, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.6, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            }
            
        ];
        this.active_scene = 0;
        this.active_light = 0;
        this.shading_alg = 'gouraud';

        this.scenes.forEach((scene, idx) => {
            scene.materials = material_callback(scene.scene);
            scene.ground_mesh = ground_mesh_callback(scene.scene, scene.ground_subdivisions);
            this['createScene'+ idx](idx);
        });

        this.keys = {};
        document.addEventListener('keydown', (event) => {
            this.keys[event.key.toLowerCase()] = true;
        });
        document.addEventListener('keyup', (event) => {
            this.keys[event.key.toLowerCase()] = false;
        });
    }

    createScene0(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        let light2 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light2.diffuse = new Color3(1.0, 0.0, 0.0);
        light2.specular = new Color3(1.0, 0.3, 0.0);
        current_scene.lights.push(light2);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        /*
        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);
        */

        // Create custom model 
        let custom_model = new Mesh('custom_model', scene);
        custom_model.position = new Vector3(-1.0, 0.5, 2.0);
        let vertex_positions = [
            // front of cube
            -1.0, -1.0,  0.000, // vertex 0 
            1.0, -1.0,  0.000, // vertex 1 
            1.0,  1.0,  0.000, // vertex 2 
            -1.0, 1.0, 0.000,  // vertex 3 
            
            // back of cube
            -1.0, -1.0, -1.0, // vertex 4
            1.0, -1.0, -1.0, // vertex 5
            1.0, 1.0, -1.0, // vertex 6
            -1.0, 1.0, -1.0, // vertex 7

            // top of cube
            1.0,  1.0,  0.000, // vertex 8
            -1.0, 1.0, 0.000,  // vertex 9
            1.0, 1.0, -1.0, // vertex 10
            -1.0, 1.0, -1.0, // vertex 11

            // bottom of cube
            -1.0, -1.0,  0.000, // vertex 12
            1.0, -1.0,  0.000, // vertex 13
            -1.0, -1.0, -1.0, // vertex 14
            1.0, -1.0, -1.0, // vertex 15

            // left of cube
            -1.0, -1.0,  0.000, // vertex 16
            -1.0, 1.0, 0.00,  // vertex 17
            -1.0, -1.0, -1.0, // vertex 18
            -1.0, 1.0, -1.0, // vertex 19

            // right of cube
            1.0, -1.0,  0.000, // vertex 20
            1.0,  1.0,  0.000, // vertex 21
            1.0, -1.0, -1.0, // vertex 22
            1.0, 1.0, -1.0, // vertex 23

            // left square pyramid 
            // front
            -1.0, 1.0, 0.0, // vertex 24
            -0.75, 1.0, 0.0, // vertex 25
            -0.875, 1.25, -0.125, // vertex 26
            // back 
            -1.0, 1.0, -0.25,   // vertex 27
            -0.75, 1, -0.25,    // vertex 28
            -0.875, 1.25, -0.125,   // vertex 29 
            // right 
            -0.75, 1.0, 0.0,    // vertex 30
            -0.75, 1, -0.25,    // vertex 31
            -0.875, 1.25, -0.125,   // vertex 32
            // left 
            -1.0, 1.0, 0.0,     // vertex 33
            -1.0, 1.0, -0.25,   // vertex 34
            -0.875, 1.25, -0.125,    // vertex 35

            // right square pyramid
            // front
            0.75, 1.0, 0.0, // vertex 36
            1.0, 1.0, 0.0, // vertex 37
            0.875, 1.25, -0.125, // vertex 38
            // back 
            0.75, 1.0, -0.25,   // vertex 39
            1.0, 1.0, -0.25,    // vertex 40
            0.875, 1.25, -0.125,   // vertex 41 
            // right 
            1.0, 1.0, 0.0,    // vertex 42
            1.0, 1, -0.25,    // vertex 43
            0.875, 1.25, -0.125,   // vertex 44
            // left 
            0.75, 1.0, 0.0,     // vertex 45
            0.75, 1.0, -0.25,   // vertex 46
            0.875, 1.25, -0.125,    // vertex 47

            // back center square pyramid 
            // front 
            -0.5, 1.0, -0.5,    // vertex 48
            0.5, 1.0, -0.5,     // vertex 49
            0.0, 1.25, -0.75,   // vertex 50
            // back 
            -0.5, 1.0, -1.0,    // vertex 51
            0.5, 1.0, -1.0,     // vertex 52
            0.0, 1.25, -0.75,   // vertex 53
            // right 
            0.5, 1.0, -0.5,     // vertex 54
            0.5, 1.0, -1.0,     // vertex 55
            0.0, 1.25, -0.75,   // vertex 56
            // left 
            -0.5, 1.0, -0.5,    // vertex 57
            -0.5, 1.0, -1.0,    // vertex 58
            0.0, 1.25, -0.75    // vertex 59
            
        ];
        let vertex_normals = [
            0.0, 0.0, 1.0,  
            0.0, 0.0, 1.0,  
            0.0, 0.0, 1.0,  
            0.0, 0.0, 1.0,  
            
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,
            0.0, 0.0, -1.0,

            0.0, 1.0, 0.0,
            0.0, 1.0, 0.0, 
            0.0, 1.0, 0.0, 
            0.0, 1.0, 0.0,

            0.0, -1.0, 0.0,
            0.0, -1.0, 0.0, 
            0.0, -1.0, 0.0, 
            0.0, -1.0, 0.0,

            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,
            -1.0, 0.0, 0.0,

            1.0, 0.0, 0.0, 
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,
            1.0, 0.0, 0.0,

            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944, 

            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,

            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,

            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944, 

            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,

            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,

            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            0.0, 0.4472, 0.8944,
            
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944,
            0.0, 0.4472, -0.8944, 

            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,
            0.8944, 0.4472, 0.0,

            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,
            -0.8944, 0.4472, 0.0,
        ];
        let vertex_uvs = [
            0.0, 0.0,     // uv 0 
            1.0, 0.0,     // uv 1 
            1.0, 1.0,      // uv 2
            0.0, 1.0,    // uv 3 

            0.0, 0.0,   // uv 4
            1.0, 0.0,   // uv 5
            1.0, 1.0,   // uv 6 
            0.0, 1.0,   // uv 7

            1.0, 1.0, 
            0.0, 1.0,
            1.0, 1.0,
            0.0, 1.0,

            0.0, 0.0,
            1.0, 0.0,
            0.0, 0.0,
            1.0, 0.0,

            0.0, 0.0,
            0.0, 1.0,
            0.0, 0.0,
            0.0, 1.0,

            1.0, 0.0,
            1.0, 1.0,
            1.0, 0.0,
            1.0, 1.0,

            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,

            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,

            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,
            0.0, 0.0,

        ];

        let triangle_indices = [
            0, 1, 2,     // front side
            0, 2, 3,
                          
            4, 6, 5,    // back side
            4, 7, 6,

            9, 8, 10,   // top
            9, 10, 11,

            12, 15, 13,     // bottom 
            12, 14, 15,

            18, 16, 17, // left 
            18, 17, 19,
            
            22, 20, 21,     // right 
            22, 21, 23,

            // front left square pyramid
            24, 25, 26, 
            27, 29, 28,
            30, 31, 32, 
            33, 35, 34,

            // front right pyramid
            36, 37, 38, 
            39, 41, 40, 
            42, 43, 44,
            45, 47, 46,

            // back square pyramid 
            48, 49, 50, 
            51, 53, 52, 
            54, 55, 56, 
            57, 59, 58,

        ];
        let vertex_data = new VertexData();
        vertex_data.positions = vertex_positions;
        vertex_data.uvs = vertex_uvs;
        vertex_data.normals = vertex_normals;
        vertex_data.indices = triangle_indices;
        vertex_data.applyToMesh(custom_model);
        custom_model.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 20,
            texture_scale: new Vector2(1.0, 1.0)
        }
        custom_model.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(custom_model);



        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...

            //Update light movements (user input)
            this.updateActiveLight(current_scene);
            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }

    createScene1(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);

        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => { //key presses & transformations
            // update models and lights here (if needed)
            // ...

            //Update light movements (user input)
            this.updateActiveLight(current_scene);

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }

    createScene2(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);


        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => { //key presses & transformations
            // update models and lights here (if needed)
            // ...

            //Update light movements (user input)
            this.updateActiveLight(current_scene);

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }
    
    // Helper function for moving light position based on keyboard movements
    updateActiveLight(current_scene){
        let light = current_scene.lights[this.active_light]

        if (this.keys['a']) {
            //negative x
            light.position.x-=0.1;
        }
        if (this.keys['d']) {
            //positive x
            light.position.x+=0.1;
        }
        if (this.keys['f']) {
            //negative y
            light.position.y-=0.1;
        }
        if (this.keys['r']) {
            //positive y
            light.position.y+=0.1;
        }
        if (this.keys['w']) {
            //negative z
            light.position.z-=0.1;
        }
        if (this.keys['s']) {
            //positive z
            light.position.z+=0.1; 
        }
    }

    updateShaderUniforms(scene_idx, shader) {
        let current_scene = this.scenes[scene_idx];
        shader.setVector3('camera_position', current_scene.camera.position);
        shader.setColor3('ambient', current_scene.scene.ambientColor);
        shader.setInt('num_lights', current_scene.lights.length);
        let light_positions = [];
        let light_colors = [];
        current_scene.lights.forEach((light) => {
            light_positions.push(light.position.x, light.position.y, light.position.z);
            light_colors.push(light.diffuse);
        });
        shader.setArray3('light_positions', light_positions);
        shader.setColor3Array('light_colors', light_colors);
    }

    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        this.active_scene = idx;
    }

    setShadingAlgorithm(algorithm) {
        this.shading_alg = algorithm;

        this.scenes.forEach((scene) => {
            let materials = scene.materials;
            let ground_mesh = scene.ground_mesh;

            ground_mesh.material = materials['ground_' + this.shading_alg];
            scene.models.forEach((model) => {
                model.material = materials['illum_' + this.shading_alg];
            });
        });
    }

    setHeightScale(scale) {
        this.scenes.forEach((scene) => {
            let ground_mesh = scene.ground_mesh;
            ground_mesh.metadata.height_scalar = scale;
        });
    }

    setActiveLight(idx) {
        console.log(idx);
        this.active_light = idx;
    }
}

export { Renderer }
