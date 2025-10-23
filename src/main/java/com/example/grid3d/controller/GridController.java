package com.example.grid3d.controller;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.FileWriter;
import java.nio.file.Paths;

@RestController
public class GridController {

    @GetMapping("/api/grid3d")
    public String getGrid3D() {
        int[][] grid = {
            {1, 0, 1},
            {1, 1, 1},
            {0, 1, 0}
        };

        JSONArray cubes = new JSONArray();
        for (int y = 0; y < grid.length; y++) {
            for (int x = 0; x < grid[0].length; x++) {
                if (grid[y][x] == 1) {
                    JSONObject cube = new JSONObject();
                    cube.put("x", x);
                    cube.put("y", 0);
                    cube.put("z", y);
                    cubes.put(cube);
                }
            }
        }

        JSONObject result = new JSONObject();
        result.put("cubes", cubes);

        // Write JSON to static folder
        try (FileWriter writer = new FileWriter(
                Paths.get("src/main/resources/static/grid3d.json").toFile())) {
            writer.write(result.toString(2)); // pretty print
        } catch (Exception e) {
            e.printStackTrace();
        }

        return result.toString();
    }
}
