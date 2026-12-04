#version 300 es
precision highp float;

// Attributes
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

// Output
out vec3 model_position;
out vec3 model_normal;
out vec2 model_uv;

void main() {
    // Get initial position of vertex (prior to height displacement)
    vec4 world_pos = world * vec4(position, 1.0);

    // Pass vertex position onto the fragment shader
    model_position = world_pos.xyz;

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

    // Pass vertex normal onto the fragment shader
    model_normal = normalize(cross(tan, bitan));

    // Pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * vec4(p_pos,1.0);
}
