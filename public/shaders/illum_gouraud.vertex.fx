#version 300 es
precision highp float;

// Attributes
in vec3 position; 
in vec3 normal;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// material
uniform vec2 texture_scale; 
uniform float mat_shininess;
// camera
uniform vec3 camera_position;
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

void main() { //How much light?
    // Pass diffuse and specular illumination onto the fragment shader
    diffuse_illum = vec3(0.0, 0.0, 0.0);
    specular_illum = vec3(0.0, 0.0, 0.0);
    
    for (int i=0; i<num_lights; i++) {
        vec3 world_position = (world * vec4(position, 1.0)).xyz;
        vec3 N = normalize(mat3(transpose(inverse(world)))*normal);
        vec3 L_not_normalized = light_positions[i] - world_position;
        vec3 L = normalize(L_not_normalized);
        vec3 V_not_normalized = camera_position - world_position;
        vec3 V = normalize(V_not_normalized);
        float cos_theta = dot(N, L);
        if (cos_theta > 0) { 
            diffuse_illum += (light_colors[i] * cos_theta);
            vec3 R_not_normalized = 2*cos_theta*N - L;
            vec3 R = normalize(R_not_normalized);
            float cos_phi = max(0, dot(R, V));
            float cos_phi_power = pow(cos_phi, mat_shininess);
            specular_illum += (light_colors[i] * cos_phi_power);
        }
    }
     
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world * vec4(position, 1.0);
}
