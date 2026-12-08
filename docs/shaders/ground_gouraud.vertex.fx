#version 300 es
precision highp float;

// Attributes
// exact same for gouraud and phong 
in vec3 position;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// height displacement
uniform vec2 ground_size;
uniform float height_scalar;
uniform sampler2D heightmap;
// material
uniform vec2 texture_scale;
// below this are uniforms that are not in phong vertex shader
uniform float mat_shininess;
// camera
uniform vec3 camera_position;  
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec2 model_uv;
out vec3 diffuse_illum; // different from phong
out vec3 specular_illum; // different from phong

void main() {
    // Get initial position of vertex (prior to height displacement)
    vec4 world_pos = world * vec4(position, 1.0);

    // model_position = world_pos.xyz; 

    // Pass diffuse and specular illumination onto the fragment shader
    diffuse_illum = vec3(0.0, 0.0, 0.0);
    specular_illum = vec3(0.0, 0.0, 0.0);

     //2 nearby points to find new normal from grayscale texture
    float delta = 0.01;
    vec2 n1_uv = uv + vec2(0.0,delta);
    vec2 n2_uv = uv + vec2(delta,0.0);
    float n1_grayscale = texture(heightmap, n1_uv).r;
    float n2_grayscale = texture(heightmap, n2_uv).r;
    float p_grayscale = texture(heightmap, uv).r;

    //height_scalar
    float n1_displace = (n1_grayscale - 0.5) * height_scalar * 2.0;
    float n2_displace = (n2_grayscale - 0.5) * height_scalar * 2.0;
    float p_displace = (p_grayscale - 0.5) * height_scalar * 2.0;

    vec2 ground_delta = delta * ground_size;
    vec3 n1_pos = vec3(world_pos.x, world_pos.y + n1_displace, world_pos.z + ground_delta.y);
    vec3 n2_pos = vec3(world_pos.x + ground_delta.x, world_pos.y + n2_displace, world_pos.z);
    vec3 p_pos = vec3(world_pos.x, world_pos.y + p_displace, world_pos.z);

    vec3 tan = n1_pos - p_pos;
    vec3 bitan = n2_pos - p_pos;

    // calculated normal with height map 
    vec3 model_normal = normalize(cross(tan, bitan));
    
    for (int i=0; i<num_lights; i++) { // loop through all lights
        vec3 n = normalize(model_normal);
        vec3 l = normalize(light_positions[i] - p_pos);
        float cos_theta = dot(n, l);
        // diffuse = Ip * Kd * cos(theta)
        // Kd in fragment shader so only partially calculate
        diffuse_illum += light_colors[i] * max(0.0, cos_theta);
        if (cos_theta > 0.0) {
            vec3 r = normalize((2.0*(cos_theta)*n) - l);
            // specular = Ip * Ks * cos(phi)^n
            // Ks in fragment shader so only partially calculate
            vec3 v = normalize(camera_position - p_pos);
            specular_illum += light_colors[i] * pow(max(0.0, dot(r,v)), mat_shininess);
        }
    }

    // Pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * vec4(p_pos, 1.0);
}
