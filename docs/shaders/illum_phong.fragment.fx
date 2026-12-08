#version 300 es
precision mediump float;

// Input
in vec3 model_position;
in vec3 model_normal;
in vec2 model_uv;

// Uniforms
// material
uniform vec3 mat_color; //Kd & Ka
uniform vec3 mat_specular; //Ks
uniform float mat_shininess; //n
uniform sampler2D mat_texture;
// camera
uniform vec3 camera_position;
// lights
uniform vec3 ambient; // Ia
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec4 FragColor;

void main() { //interpolation/barycentric & uv is already done in rasterization

    vec3 base_color = mat_color * texture(mat_texture, model_uv).rgb;

    //Ambient = Ia * Ka
    vec3 amb_color = ambient * base_color;

    vec3 diff_color = vec3(0.0);
    vec3 spec_color = vec3(0.0);

    for (int i = 0; i < num_lights; i++){ //loop through all light positions
        //norm(surface normal) . norm(light direction)
        vec3 n = normalize(model_normal);
        vec3 l = normalize(light_positions[i] - model_position);
        float nl = dot(n, l);

        //Diffuse = Ip * Kd * (norm(surf norm) . norm(light direction))
        diff_color += light_colors[i] * base_color * max(0.0, nl);

        if (nl > 0.0){ //Only if the surface is facing the light, else specular = 0

            //R = 2 * ((norm(surface normal) . norm(light direction)) * norm(surf normal) - norm(light direction
            vec3 r = normalize((2.0 * nl * n) - l);

            //Specular = Ip * Ks * (R . norm(view direction))^n
            vec3 v = normalize(camera_position - model_position);
            spec_color += light_colors[i] * mat_specular * pow(max(0.0, dot(r,v)), mat_shininess);
        }
    }

    //Ambient, Diffuse, Specular
    FragColor = vec4(amb_color + diff_color + spec_color, 1.0);
}
