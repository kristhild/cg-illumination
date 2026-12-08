#version 300 es
precision mediump float;

// Input
in vec2 model_uv;
in vec3 diffuse_illum;
in vec3 specular_illum;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform sampler2D mat_texture;
// light from environment
uniform vec3 ambient; // Ia

// Output
out vec4 FragColor;

void main() {
    vec3 base_color = mat_color * texture(mat_texture, model_uv).rgb;

    // Ambient = Ia * Ka
    vec3 amb_color = ambient * base_color;
    // Diffuse = Ip * Kd * cos_theta = diffuse_illum * model_color
    vec3 diff_color = diffuse_illum * base_color;
    // Specular = Ip * Ks * cos(phi)^n = specular_illum * mat_specular
    vec3 spec_color = specular_illum * mat_specular;
    FragColor = vec4(amb_color + diff_color + spec_color, 1.0);
    // FragColor = vec4(amb_color + model_color * diffuse_illum + mat_specular * specular_illum, 1.0);
}
